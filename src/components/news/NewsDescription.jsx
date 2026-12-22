import { Modal } from 'react-bootstrap';

export default function NewsDescription({ game, show, onClose }) {
  const description = game?.description?.replace(/\[url=[^\]]*\]([\s\S]*?)\[\/url\]/gi, '$1');

  return (
    <Modal show={show} onHide={onClose} centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>{game?.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {game?.image?.url && (
          <img className="img-fluid d-block mx-auto mb-3 rounded-3" src={game.image.url} alt={game.title} />
        )}
        <p><strong>Release Date: </strong>{game?.released || 'TBA'}</p>
        <p>{description || 'There is no description yet'}</p>
      </Modal.Body>
    </Modal>
  );
}