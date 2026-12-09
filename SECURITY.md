# Security Policy

## Supported Versions

We actively support the following versions of Bayan Flow:

| Version | Supported          |
| ------- | ------------------ |
| 0.5.x  | :white_check_mark: |

## Reporting a Vulnerability

We take the security of Bayan Flow seriously. If you discover a security vulnerability, please follow these steps:

### How to Report

1. **Do not** create a public GitHub issue for security vulnerabilities
2. Report privately through [GitHub private vulnerability reporting](https://github.com/ayoub3bidi/bayan-flow/security/advisories/new) (Security tab → Report a vulnerability), or send an email to [contact@bayanflow.com](mailto:contact@bayanflow.com) with:
   - A clear description of the vulnerability
   - Steps to reproduce the issue
   - Potential impact assessment
   - Any suggested fixes (if available)

### What to Expect

- **Acknowledgment**: We will acknowledge receipt of your report within 48 hours
- **Initial Assessment**: We will provide an initial assessment within 5 business days
- **Updates**: We will keep you informed of our progress throughout the investigation
- **Resolution**: We aim to resolve critical vulnerabilities within 30 days

### Responsible Disclosure

We follow responsible disclosure practices:

- We will work with you to understand and resolve the issue
- We will not take legal action against researchers who:
  - Report vulnerabilities in good faith
  - Do not access or modify user data
  - Do not disrupt our services
  - Follow this disclosure process

### Recognition

We appreciate security researchers who help keep Bayan Flow safe. With your permission, we will:

- Acknowledge your contribution in our security advisories
- Include you in our hall of fame (if you wish)
- Provide updates on the fix implementation

## Security Best Practices

### For Users

- Keep your browser updated to the latest version
- Be cautious when running the application with custom algorithms
- Report any suspicious behavior or unexpected errors

### For Contributors

- Follow secure coding practices
- Validate all inputs and sanitize outputs
- Use dependency scanning tools
- Keep dependencies updated
- Follow the principle of least privilege

### For Maintainers: Reviewing Outside Pull Requests

- Read the full diff on GitHub before anything else
- Never check out an untrusted PR and run `pnpm install`, lint, build, or tests on it locally
- Treat these changes as high-risk: `package.json` scripts (`postinstall`, `prepare`), tool configs that import code (`eslint.config.js`, `vite.config.js`), `.gitmodules`, bot configs (`.coderabbit.yaml`), and anything under `.github/`
- Approve workflow runs for outside contributors only after the diff has been reviewed

## Security Features

Bayan Flow implements several security measures:

- **Client-side only**: No server-side data processing or storage for algorithm execution
- **Local algorithm execution**: Sorting, searching, pathfinding, and graph visualizations run entirely in the browser
- **Limited third-party calls**: PostHog analytics (privacy-oriented, via first-party proxy), GitHub public API (release/repo metadata), and jsDelivr (Pyodide, only when the user opens the Python panel)
- **HTTP security headers** (via Cloudflare Workers static assets `public/_headers`): Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy
- **Content Security Policy**: Restricts script, connect, frame, and worker sources to approved origins
- **Automated scanning**:
  - **Semgrep** — static analysis on pull requests and scheduled full scans (GitHub Actions + Semgrep AppSec Platform)
  - **Socket** — supply-chain dependency analysis on pull requests (GitHub App)
  - **pnpm audit** — production dependency CVE checks in CI
- **Code review**: Contributions are reviewed before merge; `main` requires approving review

## Known Security Considerations

- **Algorithm execution**: Custom Python code runs in a Web Worker via Pyodide; user-edited code executes in the browser context
- **Local storage**: User preferences are stored locally in the browser
- **Third-party dependencies**: We regularly audit and update dependencies

## Contact

For security-related questions or concerns, please contact:
- Email: [contact@bayanflow.com](mailto:contact@bayanflow.com)
- Subject line: "Bayan Flow Security"

Thank you for helping keep Bayan Flow secure!
