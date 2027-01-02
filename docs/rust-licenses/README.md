# Native credential adapter: Rust notices

The project's native DPAPI adapter source remains MIT under the project license. The Windows x64 `.node` also links the Rust standard library and the static Microsoft CRT. This directory preserves exact unmodified Rust license/notice bytes for the toolchain used to build the adapter: rustc 1.101.0, commit `4fe83d837d4fb63f0c49e9bf5c74ea07cb8ced25`.

- `LICENSE-MIT.txt`, `LICENSE-APACHE.txt`, `COPYRIGHT.txt`: exact files `LICENSE-MIT`, `LICENSE-APACHE`, `COPYRIGHT` from [the official Rust repository at that commit](https://github.com/rust-lang/rust/tree/4fe83d837d4fb63f0c49e9bf5c74ea07cb8ced25); only the local filename extension is added for convenient viewing.
- `COPYRIGHT-library.html`: exact standard-library third-party attribution notice distributed with this Rust compiler release (`share/doc/rust/COPYRIGHT-library.html`).

No standalone compiler, linker, PDB, static library or VC redistributable DLL is shipped. An application builder must use a legally licensed toolchain and observe its license terms. The [Rust project licensing guide](https://rustc-dev-guide.rust-lang.org/licenses.html) describes the notices, and [Microsoft's deployment documentation](https://learn.microsoft.com/en-us/cpp/windows/deployment-in-visual-cpp) describes static runtime linking.

Exact SHA-256 of the four preserved files:

- `COPYRIGHT-library.html`: `6ff267b906703be75054cd9148037ad347f3afa78f189108e60bd9933a0e3766`
- `COPYRIGHT.txt`: `172020dbfd5b53a226dfde77616190a48dcff519b0bc0e6deb91a8450782c4af`
- `LICENSE-APACHE.txt`: `62c7a1e35f56406896d7aa7ca52d0cc0d272ac022b5d2796e7d6905db8a3636a`
- `LICENSE-MIT.txt`: `b71bd43a069ca0641a9ecfe585ca7b3c53b5cc1608f8b68321168698e28b5ea1`
