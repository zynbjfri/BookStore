import Header from "@/app/components/ui/Header";
import Sidebar from "@/app/components/ui/Sidebar";
import { Col, Container, Row } from "react-bootstrap";

export default function MenuLayout({ children }) {
  return (
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">{children}</main>
        </Col>
      </Row>
    </Container>
  );
}
