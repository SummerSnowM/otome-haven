import { useState } from "react"
import { Card, Button } from 'react-bootstrap';
import ReleaseDescription from "./ReleaseDescription";
import '../../css/Releases.css';

export default function LatestRelease({ game }) {
    const [showDescription, setShowDescription] = useState(false);
    const [imageUnavailable, setImageUnavailable] = useState(false);
    const [isLandscape, setIsLandscape] = useState(false);

    // Save Favourites
    // const [isFavorite, setIsFavorite] = useState(false);

    const handleToggleDescription = () => setShowDescription((open) => !open);
    const imageUrl = game?.image?.url;

    const PLATFORM_NAMES = {
        swi: "Nintendo Switch",
        sw2: "Nintendo Switch 2",
        win: "Windows",
        psv: "PS Vita",
        ps4: "PS4",
        ps5: "PS5",
        ios: "iOS",
        and: "Android",
    };

    const platforms = (game?.platforms ?? [])
        .map((code) => PLATFORM_NAMES[code] ?? code)
        .join(", ");

    return (
        <Card className="latest-game h-100">
            <div className="latest-game__cover">
                {imageUrl && !imageUnavailable ? (
                    <>
                        {/* Blurred copy fills the space around the cover */}
                        <img className="latest-game__backdrop" src={imageUrl} alt="" aria-hidden="true" />
                        <img
                            className={`latest-game__image ${isLandscape ? "latest-game__image--landscape" : ""}`}
                            src={imageUrl}
                            alt={game?.title ? `${game.title} cover` : "Game cover"}
                            onLoad={(e) => setIsLandscape(e.target.naturalWidth > e.target.naturalHeight)}
                            onError={() => setImageUnavailable(true)}
                        />
                    </>
                ) : (
                    <div className="latest-game__placeholder" role="img" aria-label="No image available">
                        No image available
                    </div>
                )}

                {/* Save favourites */}
                {/* <button
                    type="button"
                    className="latest-game__favorite"
                    onClick={() => setIsFavorite((value) => !value)}
                    aria-pressed={isFavorite}
                    aria-label="Favorite"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"}
                        stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
                    </svg>
                </button> */}
            </div>

            <Card.Body className="latest-game__body">
                <div className="latest-game__meta">
                    {game?.released && (
                        <span className="latest-game__date">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                            <span className="visually-hidden">Release date: </span>
                            {game.released}
                        </span>
                    )}
                    {platforms && <span className="latest-game__platform">{platforms}</span>}
                </div>

                <Card.Title className="latest-game__title">{game?.title}</Card.Title>

                <button
                    type="button"
                    className="latest-game__toggle"
                    onClick={handleToggleDescription}
                    aria-expanded={showDescription}
                >
                    {showDescription ? "Hide Description" : "Show Description"}
                    <span className="latest-game__caret" aria-hidden="true" />
                </button>

                <ReleaseDescription
                    game={game}
                    show={showDescription}
                    onClose={handleToggleDescription}
                />
            </Card.Body>
        </Card>
    );
}