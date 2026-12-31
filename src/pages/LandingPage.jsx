import { Container, Row, Col, Image, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import landing from '../assets/landing.jpg'
import '../css/LandingPage.css'

const CalendarIcon = () => (
    <svg viewBox="0 0 64 64" className="feature-icon" aria-hidden="true">
        <rect x="6" y="12" width="42" height="40" rx="4" />
        <path className="tint" d="M6 16a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v7H6z" />
        <path d="M16 7v10M38 7v10" />
        <path d="M14 30h5v5h-5zM25 30h5v5h-5zM36 30h5v5h-5zM14 41h5v5h-5zM25 41h5v5h-5z" />
        <circle className="solid" cx="47" cy="47" r="12" />
        <path d="M47 40v7h6" />
    </svg>
);

const ConsoleIcon = () => (
    <svg viewBox="0 0 64 64" className="feature-icon" aria-hidden="true">
        <rect className="tint" x="3" y="16" width="58" height="32" rx="8" />
        <path d="M16 16v32M48 16v32" />
        <rect className="solid" x="20" y="21" width="24" height="22" rx="1" />
        <circle cx="9.5" cy="26" r="2.5" />
        <circle cx="54.5" cy="37" r="2.5" />
        <path d="M9.5 36v4M7.5 38h4M54.5 23v4M52.5 25h4" />
    </svg>
);

const BookIcon = () => (
    <svg viewBox="0 0 64 64" className="feature-icon" aria-hidden="true">
        <path className="tint" d="M5 20v34c9-3 19-2 27 2 8-4 18-5 27-2V20z" />
        <path className="solid" d="M32 18c-6-5-15-5-23-2v33c8-3 17-2 23 2 6-4 15-5 23-2V16c-8-3-17-3-23 2z" />
        <path d="M32 18v33M15 25q6-1 11 1M15 32q6-1 11 1M15 39q6-1 11 1M38 40q5-2 11-1" />
        <path className="tint" d="M44 20q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8z" />
        <path d="M57 6v8M53 10h8" />
    </svg>
);

const TrackerIcon = () => (
    <svg viewBox="0 0 64 64" className="feature-icon" aria-hidden="true">
        <rect x="10" y="5" width="38" height="50" rx="4" />
        <path d="M6 15h8M6 25h8M6 35h8M6 45h8" />
        <path className="tint" d="M33 5v15l5-4 5 4V5z" />
        <path d="M18 24l3 3 5-6M18 34l3 3 5-6M30 26h9M30 36h5" />
        <path className="tint" d="M40 53l-3 10 6-3 3 3 3-3 6 3-3-10" />
        <circle className="tint" cx="46" cy="44" r="13" />
        <text x="46" y="47">100%</text>
    </svg>
);

const features = [
    {
        title: 'Upcoming Releases',
        text: 'Latest releases updated to track what games are coming up in the current year.',
        icon: CalendarIcon,
    },
    {
        title: 'Game & Character Library',
        text: 'All games you have played and characters you met, recorded and displayed to reminisce.',
        icon: ConsoleIcon,
    },
    {
        title: 'Reviews & Notes',
        text: 'Add new games and characters to list down your opinions and review them.',
        icon: BookIcon,
    },
    // {
    //     title: '100% Route Tracker',
    //     text: 'For completionists who strive to 100% each game, record each route as you explore.',
    //     icon: TrackerIcon,
    // },
];

export default function LandingPage() {
    return (
        <>
            <Container className='mt-3'>
                <Row className='w-100'>
                    <Col xs={12} md={5}>
                        <Image className='landing-image' src={landing} fluid />
                    </Col>
                    <Col className='m-3 p-2 rounded-3 landing-introduction'>
                        <h1 className='landing-title'>Welcome to Otome Haven</h1>
                        <p>
                            Your all-in-one space to keep track of every otome game, finish every route, and never forget the characters that stole your heart.
                            A cozy haven for your otome memories, and yours to explore.
                        </p>
                        <div className='d-flex flex-wrap gap-4'>
                            <Button as={Link} to='/releases' variant="otome">Explore Releases</Button>
                            <Button as={Link} to='/collection' variant="otome">View Collection</Button>
                        </div>
                    </Col>
                </Row>
                <hr className='line' />
                <Row xs={1} sm={2} lg={4} className="g-4 text-center">
                    {features.map((feature) => (
                        <Col key={feature.title}>
                            <Card className="feature-card h-100">
                                <Card.Body>
                                    <feature.icon />
                                    <Card.Title as="h3">{feature.title}</Card.Title>
                                    <Card.Text>{feature.text}</Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </Container>
        </>
    )
}