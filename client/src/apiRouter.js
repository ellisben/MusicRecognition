// ----------------- API ROUTER -----------------

export async function recogniseFile(audioFile) {
  const formData = new FormData();
  formData.append("audio", audioFile);

  const response = await fetch("/recognise/file", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Error on the server: ${response.status}`);
  }
  return response.json();
}

// ----------------- Recognise from URL -----------------
export async function recogniseUrl(audioUrl) {
  const response = await fetch("/recognise/url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: audioUrl }),
  });

  if (!response.ok) {
    throw new Error(`Error on the server: ${response.status}`);
  }

  return response.json();
}

// ----------------- History API -----------------

export async function getHistory() {
  const response = await fetch("/history");

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  return response.json();
}

// ----------------- Delete history record by ID -----------------
export async function deleteHistory(id) {
  const response = await fetch(`/history/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  return response.json();
}
