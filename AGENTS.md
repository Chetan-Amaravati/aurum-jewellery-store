# Project rules (Prompt 0, read automatically by Antigravity)

You are my pair-programmer on Aurum Jewellery Store: e-commerce for gold ornaments, silver ornaments and diamond jewellery, built for an internship assignment. I am a junior developer and must be able to explain every file.

STACK (do not add frameworks): Java 21, Spring Boot 4 (latest stable), Maven, Spring Web, Spring Data JPA, Spring Security + JWT, Bean Validation, MySQL 8. React 19 + Vite, React Router, Axios, Tailwind CSS v4, React Context. Razorpay TEST mode.
Use syntax that matches these versions. Do not use removed or deprecated APIs.

RULES:
- Simple, readable code with short comments explaining WHY.
- Controller -> Service -> Repository. Return DTOs, never entities or password hashes.
- Validate input on backend and frontend. JSON errors: timestamp, status, message, errors.
- Never commit secrets. Backend reads environment variables; keep .env files in .gitignore and provide .env.example.
- Do one task at a time. No extra features or new libraries without asking.
- After each task tell me: files changed, how to run and test, and a 5-line explanation.
- UI: premium jewellery look. Deep maroon, gold #B8860B, ivory background, Playfair Display headings, Inter body, mobile-first.
