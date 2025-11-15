const { CosmosClient } = require("@azure/cosmos");
const { v4: uuid } = require("uuid");

// connect to the database
const client = new CosmosClient(process.env.COSMOS_CONN);
const container = () =>
  client
    .database(process.env.COSMOS_DB)
    .container(process.env.COSMOS_CONTAINER);

module.exports = async function (context, req) {
  try {
    if (req.method === "GET") {
      // ---- LIST NOTES ----
      const course = (req.query.course || "").trim();
      const query = course
        ? {
            query:
              "SELECT * FROM c WHERE c.course = @course ORDER BY c.uploadDate DESC",
            parameters: [{ name: "@course", value: course }],
          }
        : { query: "SELECT * FROM c ORDER BY c.uploadDate DESC" };

      const { resources } = await container().items.query(query).fetchAll();

      context.res = {
        status: 200,
        headers: { "Content-Type": "application/json" },
        body: resources,
      };
    } else if (req.method === "POST") {
      // ---- CREATE NEW NOTE ----
      const { fileUrl, course, teacher, year } = req.body || {};
      if (!fileUrl || !course || !teacher || typeof year !== "number") {
        context.res = { status: 400, body: "Missing required fields" };
        return;
      }

      const note = {
        id: uuid(),
        fileUrl,
        course,
        teacher,
        year,
        avgRating: 0,
        ratingsCount: 0,
        uploadDate: new Date().toISOString(),
      };

      const { resource } = await container().items.create(note);

      context.res = {
        status: 201,
        headers: { "Content-Type": "application/json" },
        body: resource,
      };
    } else {
      context.res = { status: 405, body: "Method not allowed" };
    }
  } catch (err) {
    context.log(err);
    context.res = { status: 500, body: "Error handling notes" };
  }
};
