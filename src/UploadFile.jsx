import { useRef, useState } from "react";

const hostUrl = "http://localhost:3001/upload";

const UploadFile = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploaded, setUploaded] = useState();
  const filePicker = useRef(null);

  const handleChange = (event) => {
    console.log(event.target.files);
    setSelectedFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    const res = await fetch(hostUrl, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    setUploaded(data);
  };

  const handlePick = () => {
    filePicker.current.click();
  };
  return (
    <>
      <button onClick={handlePick}>Select file</button>
      <input
        type="file"
        style={{ display: "none" }}
        ref={filePicker}
        onChange={handleChange}
        accept="image/*,.png,.jpg,.gif,.web"
      />
      <button onClick={handleUpload}>Upload now</button>

      {selectedFile && (
        <ul>
          <li>Name: {selectedFile.name}</li>
          <li>Type: {selectedFile.type}</li>
          <li>Size: {selectedFile.size}</li>
        </ul>
      )}
      {uploaded && (
        <div>
          <h2>{uploaded.fileName}</h2>
          <img src={uploaded.filePath} alt="" width="200" />
        </div>
      )}
    </>
  );
};

export default UploadFile;
