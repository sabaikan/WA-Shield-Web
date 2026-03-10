# WA-Shield Web

WA-Shield Web is a comprehensive web dashboard and community platform designed to protect users from scams, hoaxes, malicious links, and dangerous files. It integrates with various scanning engines, including VirusTotal, Google Safe Browsing, Truecaller, and AI-powered analysis (Gemini) to provide robust security checks.

## Features
- **URL Scanning**: Deep scans links for phishing, malware, and deceptive patterns.
- **File Scanning**: Analyzes files and APKs for malicious signatures.
- **Number Checking**: Verifies phone numbers using Truecaller integration.
- **QR Code Scanning**: Extracts and sanitizes URLs hidden in QR codes.
- **Community Reports**: A platform for users to report and verify suspicious activities.
- **Admin Dashboard**: Manage official numbers, user reports, and platform settings.

## 🚀 Demo / Screenshots

*(Provide a link to your live demo here or add screenshots showing the capabilities of WA-Shield)*

> **Live Demo:** [https://wa-shield-demo.vercel.app](#) *(Replace with actual link if deployed)*

## Tech Stack
- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Database**: PostgreSQL with [Prisma ORM](https://www.prisma.io/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- **AI & ML**: Google Generative AI (Gemini), Tesseract.js (OCR)
- **Utilities**: Jimp, jsQR, Cheerio, TruecallerJS

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sabaikan/WA-Shield.git
   cd WA-Shield
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory and add the necessary environment variables based on `.env.example` (if available), including:
   - `DATABASE_URL`
   - `GEMINI_API_KEY`
   - `VIRUSTOTAL_API_KEY`
   - (And other API keys required for testing)

4. **Initialize the database:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## License
[MIT License](LICENSE)
