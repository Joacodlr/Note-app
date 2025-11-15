const {
  generateBlobSASQueryParameters,
  BlobSASPermissions,
  SASProtocol,
  StorageSharedKeyCredential
} = require("@azure/storage-blob");

module.exports = async function (context, req) {
  try {
    const { fileName, contentType } = req.body || {};
    if (!fileName || !contentType) {
      return (context.res = {
        status: 400,
        body: "fileName and contentType are required"
      });
    }

    const account = process.env.BLOB_ACCOUNT;
    const container = process.env.BLOB_CONTAINER;
    const conn = process.env.BLOB_CONN;

    // extract account key from connection string
    const keyMatch = conn.match(/AccountKey=([^;]+)/);
    const key = keyMatch && keyMatch[1];

    const nameMatch = conn.match(/AccountName=([^;]+)/);
    const accountName = nameMatch && nameMatch[1];

    const sharedKey = new StorageSharedKeyCredential(accountName, key);

    const now = new Date();
    const startsOn = new Date(now.getTime() - 5 * 60 * 1000);
    const expiresOn = new Date(now.getTime() + 15 * 60 * 1000); // valid for 15 minutes

    const sas = generateBlobSASQueryParameters(
      {
        containerName: container,
        blobName: fileName,
        permissions: BlobSASPermissions.parse("cw"), // create + write
        startsOn,
        expiresOn,
        protocol: SASProtocol.Https
      },
      sharedKey
    ).toString();

    const uploadUrl = `https://${account}.blob.core.windows.net/${container}/${fileName}?${sas}`;
    const blobUrl = uploadUrl.split("?")[0]; // link to the file without SAS token

    context.res = {
      status: 200,
      headers: { "Content-Type": "application/json" },
      body: { uploadUrl, blobUrl, contentType }
    };
  } catch (err) {
    context.log(err);
    context.res = { status: 500, body: "Error generating SAS URL" };
  }
};
