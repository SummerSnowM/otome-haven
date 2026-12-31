import { Modal } from 'react-bootstrap';
import '../../css/Releases.css';

export default function ReleaseDescription({ game, show, onClose }) {
  const description = game?.description?.replace(/\[url=[^\]]*\]([\s\S]*?)\[\/url\]/gi, '$1');

  return (
    <Modal className="modal-background" show={show} onHide={onClose} centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title className="releases-title">{game?.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {game?.image?.url && (
          <img className="img-fluid d-block mx-auto mb-3 rounded-3" src={game.image.url} alt={game.title} />
        )}
        <p className="release-modal-description"><strong>Release Date: </strong>{game?.released || 'TBA'}</p>
        <p className="release-modal-description">{description || 'There is no description yet'}</p>
      </Modal.Body>
    </Modal>
  );
}