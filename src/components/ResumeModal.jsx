import React from 'react';
import { Button, Modal } from 'react-bootstrap';
import { FiArrowUpRight } from 'react-icons/fi';

const ResumeModal = ({ show, onHide }) => <Modal show={show} onHide={onHide} centered><Modal.Header closeButton><Modal.Title>Download resume</Modal.Title></Modal.Header><Modal.Body><p>Download my latest resume as a PDF.</p><Button variant="primary" href="/assets/Resume.pdf" download>Download resume <FiArrowUpRight /></Button></Modal.Body></Modal>;

export default ResumeModal;
