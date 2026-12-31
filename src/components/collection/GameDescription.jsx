import { useState, useEffect } from "react";
import { GetCGs } from "../../services/vndbServices";
import { Card, Col, Image, Ratio, Row } from "react-bootstrap";
import { Image as ImageIcon, Star, StarFill, StarHalf } from "react-bootstrap-icons";

export default function GameDescription({ game }) {
    const { name, rating, synopsis } = game?.data?.[0] ?? {};
    const [screenshots, setScreenshots] = useState([]);

    useEffect(() => {
        if (!name) return;
        let ignore = false;

        setScreenshots([]);
        GetCGs(name).then((shots) => {
            if (!ignore) setScreenshots(shots);
        });

        return () => { ignore = true; };
    }, [name]);

    return (
        <Card className="game-header border-0 shadow-sm mb-4">
            <Card.Body className="p-4">
                <Card.Title as="h2" className="gh-title fs-4 d-flex align-items-center gap-2 mb-4">
                    <svg width="26" height="30" viewBox="0 0 26 30" className="flex-shrink-0" aria-hidden="true">
                        <rect x="2" y="1" width="22" height="28" rx="3" fill="#bd9a76" />
                        <rect x="2" y="1" width="5" height="28" rx="2" fill="#8c6b4f" />
                        <rect x="9" y="3.5" width="12.5" height="23" rx="1.5" fill="none" stroke="#dcc3a3" />
                        <ellipse cx="15.25" cy="11" rx="4.5" ry="3.5" fill="#fdf6ec" />
                    </svg>
                    Overall Game Overview
                </Card.Title>

                <div className="d-flex align-items-center gap-2 mb-3">
                    <span>Overall Rating:</span>
                    {[1, 2, 3, 4, 5].map((n) => {
                        const Icon = rating >= n ? StarFill : rating >= n - 0.5 ? StarHalf : Star;
                        return (
                            <Icon
                                key={n}
                                className={rating >= n - 0.5 ? "game-stars" : "game-star-empty"}
                                aria-hidden="true"
                            />
                        );
                    })}
                    <span>{Number(rating) > 0 ? Number(rating).toFixed(1) : "Not rated"}</span>
                </div>

                <h3 className="fs-6 fw-bold mb-1">Synopsis</h3>
                <p className="fw-normal mb-4">{synopsis || "No synopsis yet."}</p>

                <h3 className="fs-6 fw-bold d-flex align-items-center gap-2 mb-3">
                    <ImageIcon aria-hidden="true" />
                    Game Screenshots
                </h3>

                {screenshots.length === 0 ? (
                    <p className="fw-normal mb-0">No screenshots yet.</p>
                ) : (
                    <Row xs={1} sm={3} className="g-3">
                        {screenshots.map((shot, index) => (
                            <Col key={shot.url}>
                                <Ratio aspectRatio="16x9">
                                    <Image
                                        src={shot.url}
                                        alt={`Screenshot ${index + 1}`}
                                        rounded
                                        className="object-fit-cover shadow-sm"
                                    />
                                </Ratio>
                            </Col>
                        ))}
                    </Row>
                )}
            </Card.Body>
        </Card>
    );
}