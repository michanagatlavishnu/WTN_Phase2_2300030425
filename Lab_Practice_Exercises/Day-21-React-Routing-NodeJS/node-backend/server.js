const http = require('http');
const students = require('./students');

const PORT = 3000;

const server = http.createServer((req, res) => {
  res.setHeader(
    'Content-Type',
    'application/json; charset=utf-8'
  );

  const pathname = new URL(
    req.url,
    'http://localhost'
  ).pathname;

  if (req.method !== 'GET') {
    res.statusCode = 405;

    return res.end(JSON.stringify({
      message: 'Method Not Allowed'
    }));
  }

  if (pathname === '/') {
    res.statusCode = 200;

    return res.end(JSON.stringify({
      message: 'Welcome to Student Management Node.js Server',
      status: 'Running'
    }, null, 2));
  }

  if (pathname === '/students') {
    res.statusCode = 200;

    return res.end(
      JSON.stringify(students, null, 2)
    );
  }

  if (/^\/students\/\d+$/.test(pathname)) {
    const id = Number(pathname.split('/')[2]);

    const student = students.find(
      item => item.id === id
    );

    if (student) {
      res.statusCode = 200;

      return res.end(
        JSON.stringify(student, null, 2)
      );
    }

    res.statusCode = 404;

    return res.end(JSON.stringify({
      message: 'Student Not Found'
    }));
  }

  res.statusCode = 404;

  res.end(JSON.stringify({
    message: 'Route Not Found'
  }));
});

server.listen(PORT, 'localhost', () => {
  console.log('Node.js Server Started Successfully');
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Students: http://localhost:${PORT}/students`);
  console.log(`Student Details: http://localhost:${PORT}/students/101`);
});