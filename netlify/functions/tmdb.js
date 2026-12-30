const TMDB_BASE_URL = "https://api.themoviedb.org/3";

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(payload),
  };
}

exports.handler = async function handler(event) {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { status_message: "Method not allowed." });
  }

  const params = event.queryStringParameters || {};
  const action = params.action;
  let path;
  let upstreamParams;

  if (action === "search") {
    const query = typeof params.query === "string" ? params.query.trim() : "";
    const type = params.type || "";
    if (!query) {
      return jsonResponse(400, { status_message: "A search query is required." });
    }
    if (type !== "" && type !== "movie" && type !== "series") {
      return jsonResponse(400, { status_message: "Type must be movie, series, or empty." });
    }

    path = type === "movie"
      ? "/search/movie"
      : type === "series"
        ? "/search/tv"
        : "/search/multi";
    upstreamParams = new URLSearchParams({
      query,
      include_adult: "false",
    });
  } else if (action === "details") {
    const id = typeof params.id === "string" ? params.id : "";
    const mediaType = params.mediaType;
    if (!/^[1-9]\d*$/.test(id)) {
      return jsonResponse(400, { status_message: "A valid title ID is required." });
    }
    if (mediaType !== "movie" && mediaType !== "tv") {
      return jsonResponse(400, { status_message: "Media type must be movie or tv." });
    }

    path = `/${mediaType}/${id}`;
    upstreamParams = new URLSearchParams();
  } else {
    return jsonResponse(400, { status_message: "Action must be search or details." });
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return jsonResponse(500, { status_message: "TMDB_API_KEY is not configured on the server." });
  }

  upstreamParams.set("api_key", apiKey);

  try {
    const response = await fetch(`${TMDB_BASE_URL}${path}?${upstreamParams.toString()}`);
    let data;
    try {
      data = await response.json();
    } catch {
      return jsonResponse(
        response.ok ? 502 : response.status,
        { status_message: "TMDB returned an invalid response." },
      );
    }

    if (!response.ok) {
      return jsonResponse(response.status, {
        status_message: data.status_message || "TMDB request failed.",
      });
    }
    if (data.status_message) {
      return jsonResponse(
        Number.isInteger(data.status_code) ? response.status : 502,
        { status_message: data.status_message },
      );
    }

    return jsonResponse(200, data);
  } catch {
    return jsonResponse(502, { status_message: "Could not reach TMDB." });
  }
};
