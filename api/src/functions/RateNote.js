const { CosmosClient } = require("@azure/cosmos");

const client = new CosmosClient(process.env.COSMOS_CONN);
const container = client
  .database(process.env.COSMOS_DB)
  .container(process.env.COSMOS_CONTAINER);

module.exports = async function (context, req) {
  try {
    const id = context.bindingData.id; // from the URL
    const { stars, course } = req.body || {};

    // validate input
    const s = Number(stars);
    if (!id || !course || !Number.isFinite(s) || s < 1 || s > 5) {
      context.res = { status: 400, body: "id, course, and stars(1–5) are required" };
      return;
    }

    // read the note (needs both id + partition key)
    const { resource: note } = await container.item(id, course).read();
    if (!note) {
      context.res = { status: 404, body: "Note not found" };
      return;
    }

    // update average rating
    const total = note.avgRating * note.ratingsCount + s;
    note.ratingsCount += 1;
    note.avgRating = Math.round((total / note.ratingsCount) * 10) / 10;

    // save it back to the database
    const { resource: updated } = await container.item(id, course).replace(note);

    context.res = {
      status: 200,
      headers: { "Content-Type": "application/json" },
      body: updated
    };
  } catch (err) {
    context.log(err);
    context.res = { status: 500, body: "Error updating rating" };
  }
};
