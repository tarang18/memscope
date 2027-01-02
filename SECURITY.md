# Security Policy

## Local execution model

- `memscope` binds strictly to `127.0.0.1` and enforces `Host` and `Origin` checks against CSRF and DNS-rebinding requests.
- The live C11 sandbox compiles user code only to object files (`gcc -c`) and runs `objdump`. Compiled code is never executed.
- All HTTP responses include a strict `Content-Security-Policy` header and reject path traversal outside the app directory.

## Reporting issues

Report security or parser bugs via a GitHub issue with minimal reproduction steps and no secrets or third-party binaries.
