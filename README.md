# 88 Smart Life - Teacher's App Hub

A comprehensive platform for teachers to find, download, and suggest Windows applications and Android APKs to make their teaching life easier.

## 🚀 Installation & Deployment Guide

Follow these steps to install and deploy the application on your own hosting (like InfinityFree).

### 1. Prerequisites
Before you begin, ensure you have the following installed on your computer:
- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)

### 2. Local Setup
1.  **Download/Clone** the source code to your computer.
2.  Open your terminal or command prompt.
3.  Navigate to the **root folder** of the project (the folder containing `package.json`).
4.  Run the following command to install all necessary dependencies:
    ```bash
    npm install
    ```

### 3. Build for Production
To create the files that will be uploaded to your hosting, run this command in the **root folder**:
```bash
npm run build
```
This will generate a folder named `dist` in your project directory. This folder contains the final, optimized website.

### 4. Deploy to InfinityFree (or any Shared Hosting)
1.  **Log in** to your InfinityFree account and go to the **Control Panel**.
2.  Open the **Online File Manager** or use an FTP client (like FileZilla).
3.  Navigate to the `htdocs` folder.
4.  **Upload all files and folders** from inside your local `dist` folder directly into the `htdocs` folder.
    *   *Important: Do not upload the `dist` folder itself, only the contents (assets/, index.html, .htaccess, etc.).*

### 5. Handling Page Refreshes (React Router)
I have included a `.htaccess` file in the `public` folder. This file is automatically copied to the `dist` folder during the build process. It ensures that when you refresh the page or visit a direct link (like `/windows-apps`), the server correctly redirects to `index.html` so React can handle the navigation.

## 🔍 SEO & Searchability
To ensure your website is easily found on Google and other search engines, follow these best practices:

1.  **Keywords**: I have optimized the page titles and descriptions with keywords like "Teacher Tools", "Windows Apps", and "Android APKs".
2.  **Meta Tags**: Ensure the `<title>` and `<meta name="description">` in `index.html` accurately describe your site.
3.  **Sitemap**: Consider creating a `sitemap.xml` file and submitting it to [Google Search Console](https://search.google.com/search-console).
4.  **Backlinks**: Share your website on educational forums, social media, and teacher groups. The more sites that link to yours, the higher you will rank.
5.  **Content Updates**: Regularly adding new apps and tutorials will keep search engines crawling your site frequently.

## 🛠 Features
- **App Search**: Easily find apps and tutorials.
- **App Suggestions**: Logged-in users can suggest new apps for the community.
- **Admin Dashboard**: Manage apps, videos, and user suggestions (Admin credentials required).
- **Dark/Light Mode**: Toggle between themes for comfortable viewing.
- **Download Tracking**: Real-time tracking of app downloads (stored locally).
- **Star Ratings**: Community-driven ratings for every application.

## 🔑 Admin Access
To access the admin dashboard, use the following credentials on the Login page:
- **Username**: `lhon-1979`
- **Password**: `Hundredmemory`

Once logged in, a **Gear Icon** will appear in the top navigation bar (desktop) or an **Admin Dashboard** link in the mobile menu.

### Troubleshooting Admin Access
If you cannot see the Admin Dashboard after logging in:
1. Ensure your browser allows `localStorage`.
2. Try clearing your browser cache and logging in again.
3. Check that you are using the exact credentials provided above.

---
*Created for teachers, by teachers.*
