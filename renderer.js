// renderer.js
document.addEventListener('DOMContentLoaded', () => {
    // Check that the PDF library loaded correctly before starting the app
    if (!window.jspdf) {
        alert("Fatal Error: The PDF Library (jspdf) could not be loaded. The application cannot start.");
        return;
    }
    const { jsPDF } = window.jspdf;

    // --- State Variables ---
    let selectedDrive = null;
    let wipeResultData = null;

    // --- Element Selectors ---
    const allViews = document.querySelectorAll('.view');
    const allNavLinks = document.querySelectorAll('.nav-link');
    const driveList = document.getElementById('drive-list');
    const startWipeBtn = document.getElementById('start-wipe-btn');
    const toastContainer = document.getElementById('toast-container');
    const confirmModal = document.getElementById('confirm-modal');

    // --- UI Update Functions ---
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove());
        }, 3000);
    }

    function switchView(targetId) {
        allViews.forEach(view => view.classList.remove('active'));
        document.getElementById(targetId).classList.add('active');
        allNavLinks.forEach(link => link.classList.toggle('active', link.dataset.target === targetId));
    }

    function showWipeScreen(screenElement) {
        document.querySelectorAll('#wipe-container .screen').forEach(s => s.classList.remove('active'));
        screenElement.classList.add('active');
    }

    // --- Main Logic ---
    async function loadDrives() {
        const drives = await window.api.getDrives();
        driveList.innerHTML = '';
        selectedDrive = null;
        startWipeBtn.disabled = true;

        if (drives.length === 0) {
            driveList.innerHTML = `<div class="empty-state">No drives found.</div>`;
            return;
        }

        drives.forEach(drive => {
            const item = document.createElement('div');
            item.className = 'drive-item';
            item.dataset.drive = JSON.stringify(drive);
            const driveIcon = { 'SSD': '💾', 'HDD': '💽', 'USB': '🔌' }[drive.type] || '💿';
            let warningHTML = drive.isOS ? '<div class="warning">SYSTEM DRIVE</div>' : '';
            if (drive.isCorrupted) warningHTML = '<div class="warning">CORRUPTED</div>';
            item.innerHTML = `
                <span style="font-size: 1.5rem;">${driveIcon}</span>
                <div class="details">
                    <div class="name">${drive.name} (${drive.type})</div>
                    <div class="meta">${drive.size}</div>
                </div>
                ${warningHTML}
            `;
            item.addEventListener('click', () => selectDrive(item));
            driveList.appendChild(item);
        });
    }

    function selectDrive(driveElement) {
        document.querySelectorAll('.drive-item').forEach(item => item.classList.remove('selected'));
        driveElement.classList.add('selected');
        selectedDrive = JSON.parse(driveElement.dataset.drive);
        startWipeBtn.disabled = false;
    }

    async function performWipe() {
        showWipeScreen(document.getElementById('progress-screen'));
        document.getElementById('wiping-drive-name').textContent = selectedDrive.name;
        const logOutput = document.getElementById('log-output');
        logOutput.value = '';

        const wipeOptions = { drive: selectedDrive, method: document.getElementById('wipe-method').value };
        const result = await window.api.startWipe(wipeOptions);

        if (result.success) {
            document.getElementById('complete-message').textContent = result.message;
            wipeResultData = result.certificateData;
            showWipeScreen(document.getElementById('complete-screen'));
            if (document.getElementById('auto-save-logs-toggle').checked) {
                saveLogFile(logOutput.value);
            }
        } else {
            document.getElementById('error-message').textContent = result.message;
            showWipeScreen(document.getElementById('error-screen'));
        }
    }

    async function saveLogFile(logContent) {
        const result = await window.api.saveFile({
            data: logContent, title: 'Save Wipe Log',
            defaultPath: `wipe-log-${Date.now()}.log`,
            filters: [{ name: 'Log Files', extensions: ['log', 'txt'] }]
        });
        if (result.success) showToast('Log file saved successfully!', 'success');
    }

    async function saveCertificate() {
        const doc = new jsPDF();
        const data = wipeResultData;
        doc.setFontSize(22); doc.text("Secure Wipe Certificate", 105, 25, { align: 'center' });
        doc.setFontSize(10); doc.text("This document certifies the successful and irreversible erasure of data.", 105, 32, { align: 'center' });
        doc.autoTable({
            startY: 45, head: [['Parameter', 'Value']],
            body: [
                ['Drive Name', data.driveName], ['Drive Size', data.driveSize],
                ['Device Serial', data.serial], ['Wipe Method', data.method.toUpperCase()],
                ['Completion Time', data.timestamp]
            ],
            theme: 'grid', headStyles: { fillColor: [0, 122, 204] }
        });
        const finalY = doc.autoTable.previous.finalY;
        doc.setFontSize(10); doc.text("Verification Hash (SHA256):", 20, finalY + 15);
        doc.text(data.hash, 20, finalY + 20);
        doc.setFontSize(8); doc.text("TrustedWipe Prototype © 2025", 105, 285, { align: 'center' });
        const result = await window.api.saveFile({
            data: new Uint8Array(doc.output('arraybuffer')), title: 'Save Wipe Certificate',
            defaultPath: `Wipe-Certificate-${data.driveName.replace(/ /g, '_')}.pdf`,
            filters: [{ name: 'PDF Documents', extensions: ['pdf'] }]
        });
        if (result.success) showToast('Certificate saved successfully!', 'success');
    }

    function applySettings() {
        const wipeMethod = localStorage.getItem('wipeMethod') || 'dod';
        document.getElementById('wipe-method').value = wipeMethod;
        const autoSave = localStorage.getItem('autoSaveLogs') === 'true';
        document.getElementById('auto-save-logs-toggle').checked = autoSave;
    }

    // --- Event Listeners ---
    allNavLinks.forEach(link => link.addEventListener('click', (e) => { e.preventDefault(); switchView(link.dataset.target); }));
    startWipeBtn.addEventListener('click', () => { if (!selectedDrive) return; document.getElementById('modal-drive-name').textContent = selectedDrive.name; confirmModal.style.display = 'flex'; });
    document.getElementById('wipe-another-btn').addEventListener('click', () => { loadDrives(); showWipeScreen(document.getElementById('selection-screen')); });
    document.getElementById('back-to-selection-btn').addEventListener('click', () => { loadDrives(); showWipeScreen(document.getElementById('selection-screen')); });
    document.getElementById('download-cert-btn').addEventListener('click', saveCertificate);
    document.getElementById('modal-cancel-btn').addEventListener('click', () => confirmModal.style.display = 'none');
    const confirmInput = document.getElementById('confirm-drive-name');
    confirmInput.addEventListener('input', () => { document.getElementById('modal-confirm-btn').disabled = confirmInput.value !== selectedDrive.name; });
    document.getElementById('modal-confirm-btn').addEventListener('click', () => { confirmModal.style.display = 'none'; performWipe(); });
    document.getElementById('select-cert-btn').addEventListener('click', async () => {
        const result = await window.api.selectFile();
        if (result.success) {
            const verifyResultEl = document.getElementById('verify-result');
            verifyResultEl.classList.remove('hidden', 'status-success', 'status-error');
            const status = Math.random() > 0.3 ? 'success' : 'error'; // Simulate verification
            if (status === 'success') {
                verifyResultEl.classList.add('status-success');
                document.getElementById('verify-status').textContent = "✅ Certificate Valid";
                document.getElementById('verify-details').textContent = `Integrity of certificate confirmed.`;
            } else {
                verifyResultEl.classList.add('status-error');
                document.getElementById('verify-status').textContent = "❌ Certificate Invalid";
                document.getElementById('verify-details').textContent = `Signature mismatch or file corruption detected.`;
            }
        }
    });
    document.getElementById('wipe-method').addEventListener('change', (e) => { localStorage.setItem('wipeMethod', e.target.value); showToast('Settings saved!', 'success'); });
    document.getElementById('auto-save-logs-toggle').addEventListener('change', (e) => { localStorage.setItem('autoSaveLogs', e.target.checked); showToast('Settings saved!', 'success'); });
    window.api.onWipeProgress((p) => { document.getElementById('progress-bar').style.width = `${p}%`; document.getElementById('progress-text').textContent = `${p}%`; });
    window.api.onWipeLog((msg) => { const log = document.getElementById('log-output'); log.value += msg + '\n'; log.scrollTop = log.scrollHeight; });

    // --- Initial Application Load ---
    applySettings();
    loadDrives();
});