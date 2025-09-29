# 🛡️ TrustedWipe GUI Prototype

[![Electron](https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

Addressing the critical issue of data security in e-waste recycling, this project is a desktop application prototype for securely erasing storage devices. Built with Electron, it provides a user-friendly interface to simulate a secure wipe process and generate a verifiable certificate of data destruction.

---
## ✨ Features

* **Secure Wipe Simulation:** Simulates multi-pass (DoD) and single-pass (Quick) secure data erasure.
* **PDF Certificate Generation:** Creates a downloadable PDF certificate detailing the wipe process, device serial, timestamp, and a verification hash.
* **Certificate Verification:** A dedicated screen to simulate loading and verifying the authenticity of a wipe certificate.
* **Real-time Logging:** Provides a transparent, step-by-step log of the entire wiping process.
* **Error Handling:** Simulates and gracefully handles errors for "corrupted" or failed drives.
* **Configurable Settings:** Allows users to select the wipe method and toggle automatic log saving.

---
## 💻 Technology Stack

* **Framework:** **Electron**
* **Backend Logic:** **Node.js**
* **Frontend:** HTML5, CSS3, JavaScript (ES6)
* **PDF Generation:** **jsPDF** & **jspdf-autotable**
* **Packaging:** **Electron Builder**

---
## 🚀 Getting Started

Follow these instructions to get the project running on your local machine for development and testing.

### Prerequisites

You must have [Node.js](https://nodejs.org/) and npm installed.

### Installation & Setup

1.  **Clone the repository.**
    ```bash
    git clone [https://github.com/your-username/secure-wipe-gui.git](https://github.com/your-username/secure-wipe-gui.git)
    ```

2.  **Navigate to the project directory.**
    ```bash
    cd secure-wipe-gui
    ```

3.  **Install all dependencies.** This reads `package.json` and downloads the required libraries.
    ```bash
    npm install
    ```

4.  **⚠️ Manual Step: Copy Libraries**

    For PDF generation to work, two files must be manually copied from `node_modules` into the main project folder.

    * **File 1:**
        * **Copy from:** `node_modules/jspdf/dist/jspdf.umd.min.js`
        * **Paste to:** The root `secure-wipe-gui/` folder.

    * **File 2:**
        * **Copy from:** `node_modules/jspdf-autotable/dist/jspdf.plugin.autotable.js`
        * **Paste to:** The root `secure-wipe-gui/` folder.

---
## 🏃‍♀️ Running the Application

#### Development Mode
To run the app in a live development window, use this command. It allows for hot-reloading and access to developer tools.
```bash
npm start