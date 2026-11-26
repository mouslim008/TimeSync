import React, { useRef, useState } from 'react';
import { Mic, Paperclip, Send, Square, UploadCloud } from 'lucide-react';
import api from '../api';

const VoiceFileComposer = ({ onSent, placeholder = 'Write a message...', className = '' }) => {
    const [text, setText] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [recording, setRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [sendError, setSendError] = useState('');
    const shouldAutoSendAfterStopRef = useRef(false);
    const fileInputRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const streamRef = useRef(null);
    const chunksRef = useRef([]);

    const resetComposer = () => {
        setText('');
        setSelectedFile(null);
        setAudioBlob(null);
        setSendError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleFileSelect = (event) => {
        const file = event.target.files?.[0];
        if (file) setSelectedFile(file);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            const recorder = new MediaRecorder(stream);
            chunksRef.current = [];
            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };
            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                chunksRef.current = [];
                if (shouldAutoSendAfterStopRef.current) {
                    shouldAutoSendAfterStopRef.current = false;
                    setTimeout(() => {
                        sendMessage(true);
                    }, 0);
                }
            };
            recorder.start();
            mediaRecorderRef.current = recorder;
            setRecording(true);
        } catch (error) {
            console.error('Cannot access microphone', error);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop();
            setRecording(false);
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
    };

    const sendMessage = async (skipRecordingGuard = false) => {
        if (isSending) return;

        if (recording && !skipRecordingGuard) {
            shouldAutoSendAfterStopRef.current = true;
            stopRecording();
            return;
        }

        const payload = text.trim();
        if (!payload && !selectedFile && !audioBlob) return;

        setIsSending(true);
        setSendError('');
        try {
            const hasBinaryPayload = Boolean(selectedFile || audioBlob);
            if (!hasBinaryPayload) {
                await api.post('/chat/messages', { message: payload });
            } else {
                const formData = new FormData();
                formData.append('message', payload);
                if (selectedFile) formData.append('file', selectedFile);
                if (audioBlob) formData.append('voice', audioBlob, `voice-${Date.now()}.webm`);
                await api.post('/chat/messages', formData);
            }
            resetComposer();
            if (onSent) await onSent();
        } catch (error) {
            console.error('Failed to send message', error);
            setSendError(error?.response?.data?.message || 'Failed to send. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
        const file = event.dataTransfer.files?.[0];
        if (file) setSelectedFile(file);
    };

    return (
        <div
            onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
            }}
            onDragLeave={(event) => {
                event.preventDefault();
                setIsDragging(false);
            }}
            onDrop={handleDrop}
            className={`rounded-2xl border transition-all ${isDragging ? 'border-primary bg-primary/5' : 'border-gray-100'} ${className}`}
        >
            <div className="p-4 space-y-3">
                <input
                    type="text"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                />

                {(selectedFile || audioBlob) && (
                    <div className="text-xs text-gray-500 bg-gray-50 rounded-xl px-3 py-2 space-y-1">
                        {selectedFile && <p>File: {selectedFile.name}</p>}
                        {audioBlob && <p>Voice message ready</p>}
                    </div>
                )}
                {recording && (
                    <p className="text-xs text-amber-600">Recording in progress... press stop to finish or Send to stop and send automatically.</p>
                )}
                {sendError && (
                    <p className="text-xs text-red-500">{sendError}</p>
                )}

                <div className="flex items-center gap-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 bg-gray-50 text-secondary rounded-2xl border border-gray-100 hover:bg-gray-100 transition-all"
                        title="Attach file"
                    >
                        <Paperclip className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={recording ? stopRecording : startRecording}
                        className={`p-3 rounded-2xl border transition-all ${recording ? 'bg-red-50 text-red-600 border-red-100' : 'bg-gray-50 text-secondary border-gray-100 hover:bg-gray-100'}`}
                        title={recording ? 'Stop recording' : 'Record voice'}
                    >
                        {recording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                    <button
                        type="button"
                        onClick={sendMessage}
                        disabled={isSending}
                        className="ml-auto p-3 gradient-primary text-white rounded-2xl shadow-lg hover:shadow-primary/40 transition-all disabled:opacity-50"
                        title={recording ? 'Stop recording first' : 'Send'}
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-[11px] text-gray-400 flex items-center gap-1">
                    <UploadCloud className="w-3 h-3" /> Drag and drop a file here
                </p>
            </div>
        </div>
    );
};

export default VoiceFileComposer;
