# Server Setup Guide

Welcome to the WealthFlow API! To make the installation process as seamless as possible, we have provided automated setup scripts for both Windows and macOS. 

These scripts will automatically:
1. Check for and install **Node.js** if it's missing.
2. Check for and install **MongoDB Community Server** if it's missing.
3. Start the **MongoDB service**.
4. Install all required project dependencies (`npm install`).
5. Start the Node.js API server.

---

## 🍎 macOS Setup

For macOS users, an automated bash script (`setup-mac.sh`) is provided. It uses **Homebrew** (on macOS) to install any missing tools.

### Instructions:

1. Open your terminal.
2. Navigate to the root directory of the project.
3. Make the script executable (you only need to do this once):
   ```bash
   chmod +x setup-mac.sh
   ```
4. Run the setup script:
   ```bash
   ./setup-mac.sh
   ```
5. Follow any on-screen prompts. You may be asked for your system password to install missing tools like Homebrew or MongoDB.
6. Once completed, the server will start automatically. Press `Ctrl+C` to stop the server when you are done.

---

## 🪟 Windows Setup

For Windows users, an automated command script (`setup-win.cmd`) is provided. It uses **winget** (Windows Package Manager) to install missing tools, with a fallback to the official MSI installer for Node.js if needed.

### Instructions:

1. Open File Explorer and navigate to the project directory.
2. Double-click the `setup-win.cmd` file to run it.
   - *Alternatively, you can run it from Command Prompt or PowerShell:*
     ```cmd
     .\setup-win.cmd
     ```
3. Follow any on-screen prompts. If this is your first time using `winget`, you might be prompted to accept the source agreements.
4. Once completed, the server will start automatically. Press `Ctrl+C` to stop the server when you are done.

---

## 🛠️ Troubleshooting

- **Permissions:** If the script fails to install MongoDB or Node.js, try running your terminal (or Command Prompt) as an **Administrator** and execute the script again.
- **Path Issues:** Sometimes, after a fresh installation of Node.js or MongoDB, the system path doesn't update immediately. If the script tells you the tool was installed but is still not available, simply **restart your terminal** and run the setup script again.
- **Error Log:** If any step fails, the script will write detailed error information to a file named `error.log` in the project root directory. Check this file to understand what went wrong.

## Manual Setup

If you prefer to install the tools manually, please ensure you have **Node.js** and **MongoDB** installed and running on your system. please run 

```bash
npm install
npm start
```
to start the server.
