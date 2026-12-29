const API_URL = 'http://localhost:8080/students';

async function request(url, options = {}) {

  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getStudents() {
  return request(API_URL);
}

export function addStudent(student) {

  return request(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(student)
  });
}

export function updateStudent(id, student) {

  return request(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(student)
  });
}

export function deleteStudent(id) {

  return request(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
}