// JavaScript for upload_reports.html
document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('file-input');
    const uploadBtn = document.getElementById('upload-btn');
    const fileList = document.getElementById('file-list');
    const uploadCard = document.querySelector('.upload-card');
    let selectedFiles = [];

    // Handle file selection
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    // Drag and drop functionality
    uploadCard.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadCard.classList.add('dragover');
    });

    uploadCard.addEventListener('dragleave', () => {
        uploadCard.classList.remove('dragover');
    });

    uploadCard.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadCard.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    function handleFiles(files) {
        for (let file of files) {
            if (isValidFile(file)) {
                selectedFiles.push(file);
                displayFile(file);
            } else {
                alert(`${file.name} is not a supported file type.`);
            }
        }
        updateUploadButton();
    }

    function isValidFile(file) {
        const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        return validTypes.includes(file.type);
    }

    function displayFile(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span>${file.name} (${(file.size / 1024).toFixed(2)} KB)</span>
            <button class="remove-btn" data-name="${file.name}">Remove</button>
        `;
        fileList.appendChild(fileItem);

        // Remove file functionality
        fileItem.querySelector('.remove-btn').addEventListener('click', () => {
            selectedFiles = selectedFiles.filter(f => f.name !== file.name);
            fileItem.remove();
            updateUploadButton();
        });
    }

    function updateUploadButton() {
        uploadBtn.disabled = selectedFiles.length === 0;
    }

    // Upload functionality
    uploadBtn.addEventListener('click', () => {
        if (selectedFiles.length > 0) {
            // Simulate upload
            uploadBtn.textContent = 'Uploading...';
            uploadBtn.disabled = true;

            setTimeout(() => {
                alert(`Successfully uploaded ${selectedFiles.length} report(s)!`);
                selectedFiles = [];
                fileList.innerHTML = '';
                uploadBtn.textContent = 'Upload Reports';
                updateUploadButton();
            }, 2000);
        }
    });
});
