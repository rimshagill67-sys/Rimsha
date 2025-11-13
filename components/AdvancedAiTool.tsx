import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import LoadingSpinner from './LoadingSpinner';
import { useCredits } from '../hooks/useCredits';

const COST_PER_MESSAGE = 1;

interface Message {
    role: 'user' | 'model';
    text: string;
}

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    // This renderer is simple and might not cover all markdown cases,
    // but it handles code blocks, bold, italics, and inline code.
    const parts = content.split(/(```[\s\S]*?```)/g);

    return (
        <div className="prose prose-invert max-w-none text-gray-300">
            {parts.map((part, index) => {
                if (part.startsWith('```')) {
                    // Code block
                    const code = part.replace(/^```(?:\w+)?\n|```$/g, '');
                    return (
                        <pre key={index} className="bg-gray-900 text-white p-4 rounded-md overflow-x-auto my-2 text-sm">
                            <code>{code}</code>
                        </pre>
                    );
                } else {
                    // Regular text with inline markdown
                    const html = part
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\*(.*?)\*/g, '<em>$1</em>')
                        .replace(/`(.*?)`/g, '<code class="bg-gray-700 text-red-400 rounded px-1.5 py-1 font-mono text-sm">$1</code>');
                    
                    return <div key={index} dangerouslySetInnerHTML={{ __html: html.replace(/\n/g, '<br/>') }} />;
                }
            })}
        </div>
    );
};


const AdvancedAiTool: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { credits, useCredits: spendCredits, addCredits } = useCredits();

    useEffect(() => {
        try {
            if (!process.env.API_KEY) {
                throw new Error("API_KEY environment variable not set.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const newChat = ai.chats.create({
                model: 'gemini-2.5-pro',
                config: {
                    systemInstruction: 'You are a world-class senior frontend engineer with deep expertise in React, TypeScript, and modern web development. Provide expert advice, code solutions, and best practices. Your responses should be clear, concise, and ready for production use. Format code snippets using markdown.',
                },
            });
            setChat(newChat);
            setMessages([{
                role: 'model',
                text: 'Hello! I am your AI Frontend expert. How can I help you with your project today?'
            }]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to initialize AI model.');
            console.error(err);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!prompt.trim() || !chat || isLoading) return;

        if (credits < COST_PER_MESSAGE) {
            setError(`You need ${COST_PER_MESSAGE} credit to send a message.`);
            return;
        }

        const userMessage: Message = { role: 'user', text: prompt };
        
        setIsLoading(true);
        setError(null);
        setPrompt('');

        if (!spendCredits(COST_PER_MESSAGE)) {
            setError(`An error occurred while processing credits.`);
            setIsLoading(false);
            return;
        }
        
        setMessages(prev => [...prev, userMessage]);

        try {
            const responseStream = await chat.sendMessageStream({ message: prompt });
            
            let modelResponseText = '';
            let hasStartedStreaming = false;

            for await (const chunk of responseStream) {
                modelResponseText += chunk.text;
                
                if (!hasStartedStreaming) {
                    // First chunk: add a new message to the state
                    setMessages(prev => [...prev, { role: 'model', text: modelResponseText }]);
                    hasStartedStreaming = true;
                } else {
                    // Subsequent chunks: update the last message
                    setMessages(prev => {
                        const newMessages = [...prev];
                        newMessages[newMessages.length - 1] = { role: 'model', text: modelResponseText };
                        return newMessages;
                    });
                }
            }

            if (!hasStartedStreaming) { // Handle cases where the stream is empty
                setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I did not receive a response.' }]);
            }

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(errorMessage);
            setMessages(prev => [...prev, { role: 'model', text: `Sorry, something went wrong: ${errorMessage}` }]);
            addCredits(COST_PER_MESSAGE); // Refund
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleExport = () => {
        const conversationText = messages
            .map(msg => `${msg.role.toUpperCase()}:\n${msg.text}`)
            .join('\n\n--------------------------------\n\n');
        
        const blob = new Blob([conversationText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ai-world-chat-${Date.now()}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const hasEnoughCredits = credits >= COST_PER_MESSAGE;

    return (
        <div className="flex flex-col h-[calc(100vh-10rem)] bg-gray-800 rounded-xl shadow-lg">
             <div className="flex-shrink-0 p-4 border-b border-gray-700 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Advanced AI Tool</h2>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 bg-gray-700 text-gray-300 font-semibold py-2 px-3 rounded-lg hover:bg-gray-600 hover:text-white transition-colors duration-300 disabled:opacity-50"
                    aria-label="Export conversation"
                    disabled={messages.length <= 1}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    <span className="hidden sm:inline">Export</span>
                </button>
            </div>
            <div className="flex-grow p-4 overflow-y-auto">
                <div className="space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xl lg:max-w-3xl px-4 py-3 rounded-xl ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                                <MarkdownRenderer content={msg.text} />
                            </div>
                        </div>
                    ))}
                    {isLoading && messages[messages.length - 1]?.role === 'user' && (
                        <div className="flex justify-start">
                            <div className="max-w-lg px-4 py-3 rounded-lg bg-gray-700 text-gray-200">
                                <LoadingSpinner size="h-5 w-5" />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            {error && <div className="p-2 bg-red-900/50 text-red-300 border-t border-red-700 text-sm flex-shrink-0">{error}</div>}
            <div className="p-4 border-t border-gray-700 flex-shrink-0">
                <div className="flex items-center gap-4">
                    <div className="relative w-full">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder={hasEnoughCredits ? "Ask a coding question or describe a problem..." : "You don't have enough credits."}
                            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-300 resize-none"
                            rows={2}
                            disabled={isLoading || !chat || !hasEnoughCredits}
                        />
                         <div className="absolute bottom-3 right-3 text-xs font-semibold bg-gray-900/50 text-yellow-400 py-1 px-2 rounded-md">
                            Cost: {COST_PER_MESSAGE} Credit
                        </div>
                    </div>
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !prompt.trim() || !chat || !hasEnoughCredits}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-5 rounded-lg hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed h-full"
                        aria-label="Send message"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdvancedAiTool;