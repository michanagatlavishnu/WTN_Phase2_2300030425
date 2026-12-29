const net = require("node:net");
function exchange(command, payload) {
  return new Promise((resolve, reject) => {
    const socketPath = process.env.CLAMD_SOCKET;
    if (!socketPath)
      return reject(new Error("Malware scanner is not configured."));
    const socket = net.createConnection({ path: socketPath });
    let response = Buffer.alloc(0),
      settled = false;
    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      err ? reject(err) : resolve(value);
    };
    socket.setTimeout(15000, () =>
      finish(new Error("Malware scanner timed out.")),
    );
    socket.on("error", () =>
      finish(new Error("Malware scanner is unavailable.")),
    );
    socket.on("connect", () => {
      socket.write(Buffer.from(`z${command}\0`));
      if (payload) {
        const size = Buffer.alloc(4);
        size.writeUInt32BE(payload.length);
        socket.write(size);
        socket.write(payload);
        socket.write(Buffer.alloc(4));
      }
    });
    socket.on("data", (chunk) => {
      response = Buffer.concat([response, chunk]);
      if (response.length > 8192)
        return finish(new Error("Invalid malware scanner response."));
      if (response.includes(0)) {
        const text = response.toString("utf8").split("\0")[0];
        finish(null, text);
      }
    });
    socket.on("end", () => {
      if (!settled) finish(new Error("Incomplete malware scanner response."));
    });
  });
}
async function scan(buffer) {
  if (process.env.DISABLE_PDF_UPLOADS === "1")
    throw Object.assign(Error("PDF uploads are disabled on this deployment."), {
      status: 503,
    });
  if (!process.env.CLAMD_SOCKET) {
    if (process.env.NODE_ENV === "production")
      throw Object.assign(new Error("Malware scanner is unavailable."), {
        status: 503,
      });
    return;
  }
  let result;
  try {
    result = await exchange("INSTREAM", buffer);
  } catch {
    throw Object.assign(
      new Error("Malware scanner is unavailable. Try again later."),
      { status: 503 },
    );
  }
  if (/: .* FOUND$/.test(result))
    throw Object.assign(
      new Error("The file was rejected by the malware scanner."),
      { status: 422 },
    );
  if (!/^stream: OK$/.test(result))
    throw Object.assign(
      new Error("Malware scanner could not verify the file."),
      { status: 503 },
    );
}
async function ping() {
  try {
    return (await exchange("PING")) === "PONG";
  } catch {
    return false;
  }
}
module.exports = { scan, ping };
