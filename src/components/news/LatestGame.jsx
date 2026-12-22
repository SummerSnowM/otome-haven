import { useState } from "react"
import { Card, Button } from 'react-bootstrap';
import NewsDescription from "./NewsDescription";

export default function LatestGame({ game }) {
    const [showDescription, setShowDescription] = useState(false);
    const [imageUnavailable, setImageUnavailable] = useState(false);

    const handleToggleDescription = () => setShowDescription(!showDescription);
    const imageUrl = game?.image?.url;

    return (
        <>
            <Card className='mt-3 m-5 rounded-3 p-3 align-items-center game-card' style={{ backgroundColor: '#FFF7F3', border: 'transparent' }}>
                <div className="game-cover-frame">
                    {imageUrl && !imageUnavailable ? (
                        <Card.Img
                            className='rounded-3 game-cover'
                            src={imageUrl}
                            alt={game?.title ? `${game.title} cover` : 'Game cover'}
                            onError={() => setImageUnavailable(true)}
                        />
                    ) : (
                        <div className="game-cover-placeholder" role="img" aria-label="No image available">
                            No image available
                        </div>
                    )}
                </div>
                <Card.Title className='mt-3 game-title'>{game?.title}</Card.Title>
                <Card.Text>
                    <strong>Release Date: </strong>{game?.released}
                </Card.Text>
                <Button className='game-button' onClick={handleToggleDescription}>
                    {showDescription ? 'Hide Description' : 'Show Description'}
                </Button>

                <NewsDescription
                    game={game}
                    show={showDescription}
                    onClose={handleToggleDescription}
                />
            </Card>
        </>
    )
}