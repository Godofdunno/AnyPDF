const fileInput = document.getElementById("fileInput");
const fileList = document.getElementById("fileList");
const mergeBtn = document.getElementById("mergeBtn");

let selectedFiles = [];

// 1. Runs whenever the user selects PDF files
fileInput.addEventListener("change", (event) => {
  const newFiles = Array.from(event.target.files);
  selectedFiles.push(...newFiles);
  renderFileList();
});

// 2. Display the selected file names on the page
function renderFileList() {
  fileList.innerHTML = "";

  selectedFiles.forEach((file, index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}. ${file.name}`;
    fileList.appendChild(li);
  });

  // Only enable the merge button if we have 2 or more PDFs
  mergeBtn.disabled = selectedFiles.length < 2;
}

// 3. Merge the PDFs and trigger a download
mergeBtn.addEventListener("click", async () => {
  mergeBtn.disabled = true;
  mergeBtn.textContent = "Merging...";

  try {
    const mergedPdf = await PDFLib.PDFDocument.create();

    for (const file of selectedFiles) {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFLib.PDFDocument.load(bytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedBytes = await mergedPdf.save();
    const blob = new Blob([mergedBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    // Trigger an automatic download
    const link = document.createElement("a");
    link.href = url;
    link.download = "merged.pdf";
    link.click();

    URL.revokeObjectURL(url);
  } catch (error) {
    alert("Could not merge those PDFs. Make sure none of them are password-protected.");
    console.error(error);
  } finally {
    mergeBtn.textContent = "Merge PDFs";
    mergeBtn.disabled = selectedFiles.length < 2;
  }
});
