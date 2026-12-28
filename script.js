
document.addEventListener("DOMContentLoaded", () => {
    const startButton = document.getElementById("startScan");
    const analyzeButton = document.getElementById("analyzeButton");
    const imageInput = document.getElementById("imageInput");
    const cameraStatus = document.getElementById("cameraStatus");
    const imagePreview = document.getElementById("imagePreview");
    const result = document.getElementById("result");

    let selectedFile = null;



    imageInput.addEventListener("change", () => {
        selectedFile = imageInput.files[0];
        if (!selectedFile) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
            cameraStatus.textContent = "Please select a JPEG, PNG or WebP image.";
            return;
        }

        if (selectedFile.size > 8 * 1024 * 1024) {
            cameraStatus.textContent = "Image must be smaller than 8 MB.";
            imageInput.value = "";
            selectedFile = null;
            return;
        }

        const imageURL = URL.createObjectURL(selectedFile);

        imagePreview.innerHTML = `
            <img src="${imageURL}" alt="Selected oral image"
                 style="max-width:100%;max-height:300px;border-radius:12px;object-fit:contain;">
        `;

        cameraStatus.textContent = "Image selected successfully.";
        analyzeButton.style.display = "inline-block";
        result.innerHTML = "";
    });

    analyzeButton.addEventListener("click", async () => {
        if (!selectedFile) return;

        analyzeButton.disabled = true;
        analyzeButton.textContent = "Analyzing...";
        result.textContent = "Please wait while the AI model processes the image.";

        try {
            const formData = new FormData();
            formData.append("image", selectedFile);

            const response = await fetch(
    "https://denguard-backend.onrender.com/predict",
    {
        method: "POST",
        body: formData
    }
);

            const responseText = await response.text();

let data;

try {
    data = JSON.parse(responseText);
} catch (error) {
    throw new Error(
        "Server returned HTML or invalid JSON. HTTP Status: " +
        response.status +
        ". Response: " +
        responseText.substring(0, 300)
    );
}

            if (!response.ok || data.status !== "success") {
                throw new Error(data.message || "Prediction failed.");
            }

            result.innerHTML = `
                <div style="padding:20px;background:#f0fdfa;border-radius:12px;text-align:left;">
                    <h3 style="color:#0f766e;">AI Research Result</h3>
                    <h2 style="color:#1e3a8a;">${data.predicted_category}</h2>
                    <h4>Class Scores</h4>
                    ${Object.entries(data.scores).map(([name, score]) => `
                        <p><strong>${name}</strong>: ${(score * 100).toFixed(2)}%</p>
                    `).join("")}
                    <p style="font-size:13px;margin-top:15px;">${data.notice}</p>
                </div>
            `;

            cameraStatus.textContent = "Image analysis completed.";

        } catch (error) {
            result.textContent = "Error: " + error.message;
            cameraStatus.textContent = "Image analysis unsuccessful.";
        } finally {
            analyzeButton.disabled = false;
            analyzeButton.textContent = "Analyze Image";
        }
    });
});
