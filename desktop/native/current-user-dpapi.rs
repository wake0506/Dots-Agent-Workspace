// MIT. Minimal Windows x64 Node-API adapter for this app's protected local
// credential storage. No process spawning, file IO, network, shell, renderer,
// external crates, global setting or machine-scope encryption. Only DPAPI
// CurrentUser-compatible raw protect/unprotect Buffer functions.
#![cfg_attr(not(all(target_os="windows",target_arch="x86_64")),allow(dead_code))]
#[cfg(not(all(target_os="windows",target_arch="x86_64")))]
compile_error!("Only Windows x64 is supported by this audited native module");
use std::ffi::{c_char,c_void};
use std::mem::{size_of,transmute_copy};
use std::ptr::{null,null_mut,write_volatile};
use std::sync::{OnceLock,atomic::{compiler_fence,Ordering}};

const MAX_INPUT: usize = 1024 * 1024;
// DPAPI adds metadata; this bound is not permission to store more than the
// caller's independent credential-record size limit.
const MAX_OUTPUT: usize = MAX_INPUT + 64 * 1024;
const NAPI_OK: i32 = 0;
const CRYPTPROTECT_UI_FORBIDDEN: u32 = 0x1;
#[repr(C)]
struct DataBlob { cb_data:u32, pb_data:*mut u8 }
#[link(name="Crypt32")]
extern "system" {
 fn CryptProtectData(input:*const DataBlob,description:*const u16,entropy:*const DataBlob,reserved:*mut c_void,prompt:*mut c_void,flags:u32,output:*mut DataBlob)->i32;
 fn CryptUnprotectData(input:*const DataBlob,description:*mut *mut u16,entropy:*const DataBlob,reserved:*mut c_void,prompt:*mut c_void,flags:u32,output:*mut DataBlob)->i32;
}
#[link(name="Kernel32")]
extern "system" {
 fn GetModuleHandleW(name:*const u16)->*mut c_void;
 fn GetProcAddress(module:*mut c_void,name:*const c_char)->*mut c_void;
 fn LocalFree(memory:*mut c_void)->*mut c_void;
}
// Stable public Node-API C ABI signatures only. Resolve exported symbols in
// the *current executable* (Electron's documented Windows delay-loading
// model), never a user-specified or searched DLL. The release builder must
// verify these exports against the exact pinned Electron PE before loading.
type Env=*mut c_void; type Value=*mut c_void; type Info=*mut c_void;
type Callback=unsafe extern "C" fn(Env,Info)->Value;
type GetCbInfo=unsafe extern "C" fn(Env,Info,*mut usize,*mut Value,*mut Value,*mut *mut c_void)->i32;
type IsBuffer=unsafe extern "C" fn(Env,Value,*mut bool)->i32;
type GetBufferInfo=unsafe extern "C" fn(Env,Value,*mut *mut c_void,*mut usize)->i32;
type CreateBufferCopy=unsafe extern "C" fn(Env,usize,*const c_void,*mut *mut c_void,*mut Value)->i32;
type ThrowError=unsafe extern "C" fn(Env,*const c_char,*const c_char)->i32;
type CreateFunction=unsafe extern "C" fn(Env,*const c_char,usize,Option<Callback>,*mut c_void,*mut Value)->i32;
type SetNamedProperty=unsafe extern "C" fn(Env,Value,*const c_char,Value)->i32;
#[derive(Clone,Copy)]
struct Api { get_cb_info:GetCbInfo,is_buffer:IsBuffer,get_buffer_info:GetBufferInfo,create_buffer_copy:CreateBufferCopy,throw_error:ThrowError,create_function:CreateFunction,set_named_property:SetNamedProperty }
static API:OnceLock<Option<Api>>=OnceLock::new();
unsafe fn symbol<T:Copy>(module:*mut c_void,name:&'static [u8])->Option<T>{
 if module.is_null()||size_of::<T>()!=size_of::<*mut c_void>(){return None}
 let p=GetProcAddress(module,name.as_ptr().cast::<c_char>());if p.is_null(){return None}
 // T is exclusively one of the explicitly declared public Node-API function
 // pointer types above. x64 pointer size and calling convention are checked
 // by the compile target and exact runtime ABI acceptance.
 Some(transmute_copy::<*mut c_void,T>(&p))
}
fn load_api()->Option<Api>{unsafe{
 let m=GetModuleHandleW(null());
 Some(Api{get_cb_info:symbol(m,b"napi_get_cb_info\0")?,is_buffer:symbol(m,b"napi_is_buffer\0")?,get_buffer_info:symbol(m,b"napi_get_buffer_info\0")?,create_buffer_copy:symbol(m,b"napi_create_buffer_copy\0")?,throw_error:symbol(m,b"napi_throw_error\0")?,create_function:symbol(m,b"napi_create_function\0")?,set_named_property:symbol(m,b"napi_set_named_property\0")?})
}}
fn api()->Option<&'static Api>{API.get_or_init(load_api).as_ref()}
unsafe fn fail(a:&Api,env:Env)->Value{
 // No native error details, file path, token, plaintext, ciphertext or input
 // length cross the API boundary in errors. The caller maps fixed stages.
 (a.throw_error)(env,b"DAW_DPAPI_HOLD\0".as_ptr().cast(),b"Local credential protection unavailable\0".as_ptr().cast());null_mut()
}
unsafe fn release_output(blob:&mut DataBlob){
 if !blob.pb_data.is_null(){
  // DPAPI owns this allocation. Clear bounded returned memory after copying,
  // using volatile stores so the compiler cannot elide credential cleanup.
  let n=blob.cb_data as usize;if n<=MAX_OUTPUT{for i in 0..n{write_volatile(blob.pb_data.add(i),0)}}
  compiler_fence(Ordering::SeqCst);let _=LocalFree(blob.pb_data.cast());blob.pb_data=null_mut();blob.cb_data=0;
 }
}
unsafe fn transform(env:Env,info:Info,protect:bool)->Value{
 let a=match api(){Some(a)=>a,None=>return null_mut()};
 let mut args=[null_mut();2];let mut argc=args.len();
 if (a.get_cb_info)(env,info,&mut argc,args.as_mut_ptr(),null_mut(),null_mut())!=NAPI_OK||argc!=1{return fail(a,env)}
 let mut is_buffer=false;if (a.is_buffer)(env,args[0],&mut is_buffer)!=NAPI_OK||!is_buffer{return fail(a,env)}
 let mut input_ptr:*mut c_void=null_mut();let mut n=0usize;let input_limit=if protect{MAX_INPUT}else{MAX_OUTPUT};let output_limit=if protect{MAX_OUTPUT}else{MAX_INPUT};
 if (a.get_buffer_info)(env,args[0],&mut input_ptr,&mut n)!=NAPI_OK||input_ptr.is_null()||n==0||n>input_limit{return fail(a,env)}
 let input=DataBlob{cb_data:n as u32,pb_data:input_ptr.cast()};let mut output=DataBlob{cb_data:0,pb_data:null_mut()};
 // Do not pass CRYPTPROTECT_LOCAL_MACHINE; default is CurrentUser. No entropy,
 // prompts, description, audit event or password. Exact raw Windows DPAPI
 // format interoperates with existing ProtectedData(CurrentUser) PS clients.
 let ok=if protect{CryptProtectData(&input,null(),null(),null_mut(),null_mut(),CRYPTPROTECT_UI_FORBIDDEN,&mut output)}else{CryptUnprotectData(&input,null_mut(),null(),null_mut(),null_mut(),CRYPTPROTECT_UI_FORBIDDEN,&mut output)};
 if ok==0||output.pb_data.is_null()||output.cb_data==0||output.cb_data as usize>output_limit{release_output(&mut output);return fail(a,env)}
 let mut value:Value=null_mut();let status=(a.create_buffer_copy)(env,output.cb_data as usize,output.pb_data.cast(),null_mut(),&mut value);release_output(&mut output);
 if status!=NAPI_OK||value.is_null(){return fail(a,env)} value
}
unsafe extern "C" fn protect(env:Env,info:Info)->Value{transform(env,info,true)}
unsafe extern "C" fn unprotect(env:Env,info:Info)->Value{transform(env,info,false)}
// Standard Node-API module registration; no custom init or DllMain behavior.
#[no_mangle]
pub extern "C" fn node_api_module_get_api_version_v1()->i32{8}
#[no_mangle]
pub unsafe extern "C" fn napi_register_module_v1(env:Env,exports:Value)->Value{
 let a=match api(){Some(a)=>a,None=>return null_mut()};
 for (name,callback) in [(b"protect\0".as_slice(),protect as Callback),(b"unprotect\0".as_slice(),unprotect as Callback)]{
  let mut fun:Value=null_mut();let p=name.as_ptr().cast::<c_char>();
  if (a.create_function)(env,p,name.len()-1,Some(callback),null_mut(),&mut fun)!=NAPI_OK||fun.is_null()||(a.set_named_property)(env,exports,p,fun)!=NAPI_OK{return fail(a,env)}
 } exports
}
