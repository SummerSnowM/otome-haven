import { Badge, Card, Container, Dropdown, Image, ListGroup, ProgressBar, Stack } from 'react-bootstrap'
import { Check2, ChevronDown, ClipboardCheck, LockFill, Stars } from 'react-bootstrap-icons'
import { useEffect, useState } from 'react'
import { BASE_URL_DEV } from '../../App'
import axios from 'axios'
import { GetProfilePicture } from '../../services/vndbServices'
import Notification from '../Notification'

// badge classes come from GameCollection.css
const STATUS = {
    completed: { label: 'Completed', Icon: Check2, className: 'game-badge-completed' },
    inProgress: { label: 'In Progress', Icon: Stars, className: 'game-badge-backlog' },
    locked: { label: 'Locked', Icon: LockFill, className: 'game-badge-locked' },
}

export default function ChecklistCard({ characters = [], onStatusChange }) {
    const [saved, setSaved] = useState({})
    const getStatus = (character) => saved[character.id] ?? character.status ?? 'locked'

    const total = characters.length;
    const completed = characters.filter((c) => getStatus(c) === 'completed').length;
    const percent = total ? (completed / total) * 100 : 0;


    const [message, setMessage] = useState("");
    const [showToast, setShowToast] = useState(false);

    const handleOpenToast = () => setShowToast(true);
    const handleCloseToast = () => setShowToast(false);

    const handleStatusChange = async (characterId, newStatus) => {
        try {
            await axios.put(`${BASE_URL_DEV}/characters/status/${characterId}`, { status: newStatus })
            setSaved((prev) => ({ ...prev, [characterId]: newStatus }))
            onStatusChange?.(characterId, newStatus)
            setMessage("Character's Progress Status successfully updated.")
        } catch (error) {
            console.error(error)
            setMessage(`Update failed: ${error.response?.data?.message ?? error.message}`)
        }

        handleOpenToast();
    }

    useEffect(() => {
        const getProfilePicture = async () => {
            for (const character of characters) {
                const imageUrl = await GetProfilePicture(character.name);
                character.imageUrl = imageUrl;
            }
        }
        getProfilePicture();
    })

    return (
        <Container className="p-0">
            <Card className="game-card checklist-card rounded-4 shadow-sm">
                <Card.Body>
                    <Stack direction="horizontal" gap={3} className="align-items-start mb-3">
                        <ClipboardCheck size={24} className="checklist-accent flex-shrink-0" />
                        <div>
                            <Card.Title as="h5" className="game-card-title checklist-title mb-1">
                                Route Progress Checklist
                            </Card.Title>
                            <Card.Text className="game-card-muted small">
                                Toggle route status to unlock character tabs
                            </Card.Text>
                        </div>
                    </Stack>

                    <div className="game-card-muted mb-2">
                        <span className="checklist-accent fw-semibold">{completed} / {total}</span> Completed
                    </div>
                    <ProgressBar now={percent} className="checklist-progress mb-3" />

                    <ListGroup className="checklist-list">
                        {total === 0 && (
                            <ListGroup.Item className="game-card-muted small text-center">
                                No routes added yet
                            </ListGroup.Item>
                        )}

                        {characters.map((character) => {
                            const status = getStatus(character)
                            const { label, Icon, className } = STATUS[status] ?? STATUS.locked

                            return (
                                <ListGroup.Item key={character.id} className="d-flex align-items-center gap-2 px-2">
                                    <Image src={character.imageUrl} alt="" roundedCircle className="checklist-avatar" />

                                    <div className="game-info flex-grow-1">
                                        <div className="game-card-title fw-semibold checklist-name">{character.name}</div>
                                        <div className="game-card-muted checklist-cv">CV: {character.voice_actor}</div>
                                    </div>

                                    {/* a completed route is final in this card */}
                                    {status === 'completed' ? (
                                        <Badge pill bg="" className={`checklist-status ${className}`}>
                                            {label}
                                            <Icon size={12} />
                                        </Badge>
                                    ) : (
                                        <Dropdown align="end">
                                            <Dropdown.Toggle
                                                as="button"
                                                type="button"
                                                id={`route-status-${character.id}`}
                                                aria-label={`${character.name} status: ${label}`}
                                                className={`badge rounded-pill checklist-status ${className}`}
                                            >
                                                {label}
                                                <Icon size={12} />
                                                <ChevronDown size={11} />
                                            </Dropdown.Toggle>

                                            <Dropdown.Menu className="checklist-menu">
                                                {Object.entries(STATUS).map(([key, option]) => (
                                                    <Dropdown.Item
                                                        as="button"
                                                        type="button"
                                                        key={key}
                                                        aria-current={key === status}
                                                        onClick={() => handleStatusChange(character.id, key)}
                                                    >
                                                        <Badge pill bg="" className={`checklist-option ${option.className}`}>
                                                            {key === 'completed' && <Check2 size={14} aria-hidden="true" />}
                                                            {option.label}
                                                        </Badge>
                                                    </Dropdown.Item>
                                                ))}
                                            </Dropdown.Menu>
                                        </Dropdown>
                                    )}
                                </ListGroup.Item>
                            )
                        })}
                    </ListGroup>
                </Card.Body>
            </Card>

            <Notification showToast={showToast} closeToast={handleCloseToast} message={message} title="Update Character Progress Status" />
        </Container >
    )
}