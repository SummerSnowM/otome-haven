import { useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Badge, Button, Card, Col, Container, Row, Spinner, Stack } from "react-bootstrap";
import { useAuth } from "@clerk/react";
import { BASE_URL_DEV, VNDB_URL } from "../App";
import { AuthContext } from "../contexts/AuthContext";
import axios from "axios";
import "../css/Tracker.css";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "playing", label: "Playing" },
  { key: "completed", label: "Completed" },
  { key: "backlog", label: "Backlog" },
];

const STATUS_LABELS = {
  playing: "Playing",
  completed: "✓ Completed ✓",
  backlog: "Backlog",
};

// Outside the component, so it survives re-renders
const coverCache = new Map();

// Get Game Thumbnail
async function getCover(title) {
  if (coverCache.has(title)) return coverCache.get(title);

  const { data } = await axios.post(`${VNDB_URL}/vn`, {
    filters: ["search", "=", title],
    fields: "title, image.url",
    sort: "searchrank",
    results: 1,
  });

  const url = data.results[0]?.image?.url ?? null;
  coverCache.set(title, url);
  return url;
}

export default function TrackerPage() {
  const { currentUser } = useContext(AuthContext);
  const { userId } = useAuth();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [covers, setCovers] = useState({});
  // { [game.id]: { endings: number, routes: number } }
  const [progress, setProgress] = useState({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  // Get all games registered by the user
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    axios
      .get(`${BASE_URL_DEV}/games/${userId}`)
      .then((response) => {
        if (cancelled) return;
        const data = response.data.data ?? [];
        setGames(
          data.map((g) => ({
            ...g,
            title: g.title ?? g.name ?? g.gameTitle,
            // "Playing" or "PLAYING" becomes "playing", to match the filters and badge colours
            status: String(g.status ?? "").trim().toLowerCase(),
          }))
        );
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setLoadFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Look up covers once the games have arrived
  useEffect(() => {
    let cancelled = false;

    const loadCovers = async () => {
      for (const game of games) {
        if (!game.title) continue;
        try {
          const url = await getCover(game.title);
          if (cancelled) return;
          setCovers((prev) => ({ ...prev, [game.title]: url }));
        } catch (err) {
          console.error(`No cover for ${game.title}`, err);
        }
      }
    };

    loadCovers();
    return () => {
      cancelled = true;
    };
  }, [games]);

  // Get endings discovered and routes completed for each game
  useEffect(() => {
    let cancelled = false;

    games.forEach(async (game) => {
      try {
        // TODO: put your endings API here
        // const endingsRes = await axios.get(`${BASE_URL_DEV}/YOUR_ENDINGS_ENDPOINT/${game.id}`);

        // TODO: put your routes API here
        // const routesRes = await axios.get(`${BASE_URL_DEV}/YOUR_ROUTES_ENDPOINT/${game.id}`);

        // TODO: uncomment, and match these to what your APIs return
        // (use .length if an API returns a list instead of a number)
        // if (cancelled) return;
        // setProgress((prev) => ({
        //   ...prev,
        //   [game.id]: { endings: endingsRes.data.data, routes: routesRes.data.data },
        // }));
      } catch (err) {
        console.error(`No progress for ${game.title}`, err);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [games]);

  // must come after all the hooks
  if (!currentUser) return <Navigate to="/login" replace />;

  const countFor = (key) =>
    key === "all" ? games.length : games.filter((g) => g.status === key).length;

  const visibleGames = games
    .filter((g) => filter === "all" || g.status === filter)
    .map((g) => ({ ...g, coverUrl: covers[g.title] ?? g.coverUrl }));

  return (
    <Container className="tracker py-4">
      <header className="text-center">
        <h1 className="tracker-title">My Tracked Games</h1>
        <p className="tracker-description">
          Your blind playthrough route trackers, logged choices, and discovered endings
        </p>
      </header>

      <Stack direction="horizontal" gap={2} className="flex-wrap mb-4">
        {FILTERS.map(({ key, label }) => (
          <Button
            key={key}
            variant="tracker-filter"
            className="rounded-pill px-3"
            active={filter === key}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {label} ({countFor(key)})
          </Button>
        ))}
      </Stack>

      {loading && (
        <div className="text-center">
          <Spinner className='mt-3' style={{ color: '#E6B2BA' }} animation='border' />
        </div>
      )}
      {!loading && visibleGames.length === 0 && (
        <p className="text-center tracker-muted">
          {loadFailed ? "Couldn't load games, please refresh the page." : "No games added yet"}
        </p>
      )}

      <Row xs={1} md={2} className="g-4">
        {visibleGames.map((game) => (
          <Col key={game.id}>
            <Card className="tracker-card h-100 overflow-hidden shadow-sm">
              <div className="tracker-card__cover">
                {game.coverUrl ? (
                  <>
                    <Card.Img className="tracker-card__backdrop" src={game.coverUrl} alt="" />
                    <Card.Img
                      className="tracker-card__image"
                      src={game.coverUrl}
                      alt={`${game.title} cover`}
                    />
                  </>
                ) : (
                  <div className="d-flex h-100 align-items-center justify-content-center tracker-muted">
                    No cover
                  </div>
                )}
              </div>

              <Card.Body className="d-flex flex-column align-items-start">
                <Badge pill bg={null} className={`px-3 py-2 tracker-status--${game.status}`}>
                  {STATUS_LABELS[game.status]}
                </Badge>
                <Card.Title as="h2" className="fs-5 fw-bold mt-3 mb-1">
                  {game.title}
                </Card.Title>
                <Card.Text className="small tracker-muted">{game.developer}</Card.Text>

                <Stack
                  direction="horizontal"
                  gap={2}
                  className="flex-wrap justify-content-between w-100 small mt-auto mb-3"
                >
                  <span className="tracker-muted">Discovered:</span>
                  <span>
                    {progress[game.id]?.endings ?? 0} Endings • {progress[game.id]?.routes ?? 0} Routes
                    Completed
                  </span>
                </Stack>

                <Button
                  variant="tracker"
                  className="w-100"
                  onClick={() => navigate(`/tracker/${game.id}/${game.name}`)}
                >
                  Open Blind Tracker
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}