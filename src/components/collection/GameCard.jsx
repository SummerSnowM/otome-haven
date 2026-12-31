import { Card, Badge, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../../css/GameCollection.css";

const STATUS_STYLES = {
    Backlog: { className: "game-badge-backlog", icon: "○" },
    Completed: { className: "game-badge-completed", icon: "✓" },
    Playing: { className: "game-badge-playing", icon: "✦" },
};

// userId and setLoading are also passed in by the page.
// Add them to the props here once a feature needs them.
export default function GameCard({ game, imageUrl }) {
    const navigate = useNavigate();
    const { title: name, developer, status } = game;
    const rating = Math.min(5, Math.max(0, Number(game.rating) || 0));
    const filledStars = Math.round(rating);
    const statusStyle = STATUS_STYLES[status] ?? STATUS_STYLES.Backlog;

    return (
        <Card className="game-card h-100 shadow-sm rounded-4 overflow-hidden">
            {/* Cover: blurred copy behind, full cover in front */}
            <div className="game-card-cover position-relative overflow-hidden">
                {imageUrl && (
                    <>
                        <img
                            src={imageUrl}
                            alt=""
                            aria-hidden="true"
                            className="game-card-cover-blur position-absolute w-100 h-100 object-fit-cover"
                        />
                        <img
                            src={imageUrl}
                            alt={`${name} cover`}
                            className="position-absolute top-0 start-0 w-100 h-100 object-fit-contain"
                        />
                    </>
                )}

                {/* Favourites: to be implemented in the future
        <Button
          variant=""
          className="game-card-fav position-absolute top-0 end-0 m-2 rounded-circle"
          aria-label="Toggle favourite"
        >
          ♡
        </Button>
        */}
            </div>

            <Card.Body className="d-flex flex-column p-3">
                <Badge
                    pill
                    bg=""
                    className={`align-self-start mb-3 px-3 py-2 fw-medium ${statusStyle.className}`}
                >
                    {(status === "Completed" || status === "Playing") && "✓ "}
                    {status} {statusStyle.icon}
                </Badge>

                <Card.Title className="game-card-title fw-bold mb-1">{name}</Card.Title>
                <Card.Text className="game-card-muted small">{developer}</Card.Text>

                <div className="d-flex justify-content-between align-items-center small mb-3 mt-auto">
                    <span className="game-card-muted">Personal Rating:</span>
                    <span>
                        <span className="game-card-stars me-1" aria-hidden="true">
                            {"★".repeat(filledStars)}
                            {"☆".repeat(5 - filledStars)}
                        </span>
                        <span className="game-card-muted">{rating.toFixed(1)}</span>
                    </span>
                </div>

                <Button onClick={() => navigate(`/collection/${game.id}/${game.name}`)} variant="" className="game-card-btn w-100 fw-semibold">
                    Open Memory &amp; Review
                </Button>
            </Card.Body>
        </Card>
    );
}