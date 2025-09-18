import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, setDoc, getDocs, orderBy } from 'firebase/firestore';
import { db, ORDERS_COLLECTION_PATH } from '../../firebase';
import { FormInput } from '../../components/FormInput';

// --- Product Data ---
const productTypes = {
    Bags: { products: [ "MAXPLUS RED - 40 KGS", "MAXPLUS BLUE - 40 KGS", "MAXPLUS KRAFT - 40 KGS", "SUPREME RED - 40 KGS", "SUPREME BLUE - 40 KGS", "SUPREME KRAFT - 40 KGS" ] },
    Bulk: { products: [ "MAXPRO BULK - 40 KGS", "MAXPRO TONNER - 40 KGS", "SUPREME BULK - 40 KGS", "SUPREME TONNER - 40 KGS" ] }
};

export const OrderStatusTab = ({ isAuthReady }) => {
    const [plateNumber, setPlateNumber] = useState('');
    const [order, setOrder] = useState(null);
    const [queueInfo, setQueueInfo] = useState({ position: null, totalInQueue: 0 });
    const [isLoading, setIsLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const unsubscribeRef = useRef(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    useEffect(() => {
        return () => {
            if (unsubscribeRef.current) {
                unsubscribeRef.current();
            }
        };
    }, []);

    const handleCheckStatus = async (e) => {
        e.preventDefault();
        if (!isAuthReady) { alert("Connecting to the server. Please wait a moment and try again."); return; }
        if (!plateNumber) { alert('Pakiusap, ilagay ang plate number.'); return; }
        
        if (unsubscribeRef.current) {
            unsubscribeRef.current();
        }

        setIsLoading(true);
        setSearched(true);
        setOrder(null);
        setQueueInfo({ position: null, totalInQueue: 0 });
        
        const ordersRef = collection(db, ORDERS_COLLECTION_PATH);
        const q = query(ordersRef, where("plateNumber", "==", plateNumber.toUpperCase().trim()), where("status", "!=", "Order Completed"), orderBy("status"), orderBy("createdAt", "desc"));
        
        try {
            const querySnapshot = await getDocs(q);
            let foundOrder = null;

            if (!querySnapshot.empty) {
                foundOrder = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
            }
            
            if (foundOrder) {
                const unsubDoc = onSnapshot(doc(db, ORDERS_COLLECTION_PATH, foundOrder.id), (doc) => {
                    setOrder({ id: doc.id, ...doc.data() });
                    setLastUpdated(new Date());
                });

                const inQueueStatuses = ['In Queue - Outside', 'In Queue - Parking', 'Called for Weigh-In', 'At Weigh-In', 'Proceed to Loading Area', 'Loading Cement'];
                const productInfo = getProductInfo(foundOrder.product);
                
                if (productInfo.type) {
                    const queueQuery = query(
                        collection(db, ORDERS_COLLECTION_PATH), 
                        where("product", "in", productTypes[productInfo.type].products), 
                        where("status", "in", inQueueStatuses),
                        orderBy("createdAt", "asc")
                    );
                    
                    const unsubQueue = onSnapshot(queueQuery, (snapshot) => {
                        const queuedOrders = snapshot.docs.map(d => ({id: d.id, createdAt: d.data().createdAt?.toDate()}));
                        const myIndex = queuedOrders.findIndex(o => o.id === foundOrder.id);
                        setQueueInfo({ position: myIndex !== -1 ? myIndex + 1 : 'N/A', totalInQueue: queuedOrders.length });
                    });
                     unsubscribeRef.current = () => { unsubDoc(); unsubQueue(); };
                } else {
                     unsubscribeRef.current = () => { unsubDoc(); };
                }
            }
        } catch (error) {
            console.error("Error checking status:", error);
            alert("An error occurred while fetching your order status.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const getProductInfo = (productName) => {
        if (!productName) return { type: null };
        if (productTypes.Bags.products.includes(productName)) return { type: 'Bags' };
        if (productTypes.Bulk.products.includes(productName)) return { type: 'Bulk' };
        return { type: null };
    };

    return (
        <div className="space-y-4">
            <form onSubmit={handleCheckStatus} className="flex items-center gap-2">
                <div className="flex-grow">
                    <FormInput name="plateNumber" value={plateNumber} onChange={(e) => setPlateNumber(e.target.value.toUpperCase())} placeholder="ENTER YOUR PLATE NO. HERE" />
                </div>
                <button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-lg"> TRACK </button>
            </form>
            <div className="mt-4">
                {isLoading && <p className="text-center text-gray-500">Searching...</p>}
                {!isLoading && searched && !order && <p className="text-center text-gray-500">No active order found for this plate number.</p>}
                {order && (
                    <>
                        <div className="mb-4 text-center">
                            <button onClick={() => setIsChatOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"> Chat with Security Encoder or Admin </button>
                        </div>
                        <OrderStatusDisplay order={order} queueInfo={queueInfo} lastUpdated={lastUpdated} />
                    </>
                )}
            </div>
            <ChatModal order={order} isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        </div>
    );
};

// --- ITO ANG IN-UPDATE NA ORDER STATUS DISPLAY PARA TUMUGMA SA BAGONG WORKFLOW ---
const OrderStatusDisplay = ({ order, queueInfo, lastUpdated }) => {
    const workflowSteps = ['Approved', 'In Queue', 'Weigh-In', 'Loading', 'Final Check', 'Completed'];

    const statusMap = {
        'Order Received': 'Approved',
        'For Approval': 'Approved',
        'Approved - For Stamping': 'Approved',
        'In Queue - Outside': 'In Queue',
        'In Queue - Parking': 'In Queue',
        'Called for Weigh-In': 'Weigh-In',
        'At Weigh-In': 'Weigh-In',
        'Proceed to Loading Area': 'Loading',
        'Loading Cement': 'Loading',
        'At Weigh-Out': 'Final Check',
        'For Final Checks': 'Final Check',
        'Cleared for Exit': 'Completed',
        'Order Completed': 'Completed'
    };
    const currentStep = statusMap[order.status] || 'Approved';
    const currentStepIndex = workflowSteps.indexOf(currentStep);

    const statusInfo = {
        'Order Received': { text: 'Your order has been received. Please wait for approval.', color: 'bg-pink-200 text-pink-800', icon: '📄' },
        'For Approval': { text: 'Your order is being reviewed by the encoder.', color: 'bg-purple-200 text-purple-800', icon: '📄' },
        'Approved - For Stamping': { text: 'Order approved. Proceed to Training Center for stamping and to be radioed.', color: 'bg-indigo-200 text-indigo-800', icon: '✅' },
        'In Queue - Outside': { text: 'Parking is full. You are in the queue outside the plant.', color: 'bg-red-200 text-red-800', icon: '🅿️' },
        'In Queue - Parking': { text: 'You are in the Haulers Parking Area. Please monitor your queue number.', color: 'bg-yellow-200 text-yellow-800', icon: '🔢' },
        'Called for Weigh-In': { text: 'You are being called. Please proceed to the weighing scale area.', color: 'bg-blue-200 text-blue-800', icon: '⚖️' },
        'At Weigh-In': { text: 'Your truck is currently at the weighing scale.', color: 'bg-cyan-200 text-cyan-800', icon: '⚖️' },
        'Proceed to Loading Area': { text: 'Weigh-in complete. Please proceed to the designated loading area (Packhouse/Silo).', color: 'bg-blue-200 text-blue-800', icon: '➡️' },
        'Loading Cement': { text: 'Please wait while your truck is being loaded.', color: 'bg-blue-200 text-blue-800', icon: '📦' },
        'At Weigh-Out': { text: 'Loading complete. Your truck is at the final weighing scale.', color: 'bg-sky-200 text-sky-800', icon: '⚖️' },
        'For Final Checks': { text: 'Proceed to Logistic Window & Tarping Area for final checks.', color: 'bg-orange-200 text-orange-800', icon: '📝' },
        'Cleared for Exit': { text: 'All checks complete. You are cleared for exit.', color: 'bg-teal-200 text-teal-800', icon: '👍' },
        'Order Completed': { text: 'You have exited the plant. Thank you!', color: 'bg-gray-800 text-white', icon: '🏁' },
    };

    const currentStatusDetails = statusInfo[order.status] || { text: 'Status is being updated.', color: 'bg-gray-200 text-gray-800', icon: '🔄' };
    const isNextInLine = queueInfo.position === 1 && ['In Queue - Parking', 'Called for Weigh-In'].includes(order.status);

    const PLANT_LAT = 16.1648;
    const PLANT_LON = 120.5683;
    const wazeUrl = `https://waze.com/ul?ll=${PLANT_LAT},${PLANT_LON}&navigate=yes`;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${PLANT_LAT},${PLANT_LON}`;

    return (
        <div className="border rounded-lg p-6 space-y-6 bg-white shadow-md">
            <div className="text-center"><h2 className="text-2xl font-bold text-gray-800">Hauler Driver View</h2><p className="text-sm text-gray-500">Live Order Tracking</p></div>
            <div className="space-y-4">
                <h3 className="font-semibold text-gray-600 text-sm text-center">PROCESS FLOW</h3>
                <div className="flex justify-between">
                    {workflowSteps.map((step, index) => {
                        const isCompleted = index < currentStepIndex;
                        const isCurrent = index === currentStepIndex;
                        return (
                            <React.Fragment key={step}>
                                <div className="flex flex-col items-center w-1/6">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${isCompleted ? 'bg-green-500' : isCurrent ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}>
                                        {isCompleted ? ( <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg> ) : ( <span>{index + 1}</span> )}
                                    </div>
                                    <p className={`mt-2 text-xs font-semibold text-center ${isCurrent ? 'text-blue-600' : 'text-gray-500'}`}>{step}</p>
                                </div>
                                {index < workflowSteps.length - 1 && ( <div className={`flex-1 h-1 self-start mt-4 ${index < currentStepIndex ? 'bg-green-500' : 'bg-gray-300'}`}></div> )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
            <div className={`p-4 rounded-lg text-center ${currentStatusDetails.color} flex items-center justify-center`}><span className="text-2xl mr-3">{currentStatusDetails.icon}</span><div><p className="font-bold text-lg">{order.status}</p><p className="text-sm">{currentStatusDetails.text}</p></div></div>
            {isNextInLine && ( <div className="p-3 rounded-lg text-center bg-green-500 text-white animate-pulse"> <p className="font-bold text-lg">IKAW NA ANG SUSUNOD!</p> <p className="text-sm">Maghanda nang pumasok sa Weighing Scale.</p> </div> )}
            <div className="border-t pt-4"><h3 className="font-semibold text-gray-600 text-sm mb-2">ORDER DETAILS</h3><div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm"><div><p className="text-gray-500">Order ID</p><p className="font-bold text-gray-800">{order.id.substring(0, 8).toUpperCase()}</p></div><div><p className="text-gray-500">Driver</p><p className="font-bold text-gray-800">{order.driverName}</p></div><div><p className="text-gray-500">Plate No.</p><p className="font-bold text-gray-800">{order.plateNumber}</p></div><div><p className="text-gray-500">Hauler</p><p className="font-bold text-gray-800">{order.hauler}</p></div><div className="col-span-2"><p className="text-gray-500">Product</p><p className="font-bold text-gray-800">{order.product}</p></div><div><p className="text-gray-500">Quantity</p><p className="font-bold text-gray-800">{order.quantity} Bags</p></div><div><p className="text-gray-500">Destination</p><p className="font-bold text-gray-800">{order.destination}</p></div></div></div>
            <div className="border-t pt-4 space-y-4">
                <div className="flex justify-between items-center"><span className="font-semibold text-gray-600">Your Position in Queue:</span><span className="font-bold text-3xl text-blue-800">{queueInfo.position || 'N/A'}</span></div>
                <div className="flex justify-between items-center text-sm"><span className="text-gray-600">Total in Queue for this Product:</span><span className="font-bold text-gray-800">{queueInfo.totalInQueue}</span></div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                     <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold py-2 px-4 rounded-lg transition"><svg className="w-5 h-5" fill="#4285F4" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>Google Maps</a>
                     <a href={wazeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold py-2 px-4 rounded-lg transition"><svg className="w-5 h-5" fill="#33CCFF" viewBox="0 0 24 24"><path d="M12 2c-4.42 0-8 3.58-8 8 0 1.95.71 3.73 1.88 5.12L12 22l6.12-6.88C19.29 13.73 20 11.95 20 10c0-4.42-3.58-8-8-8zm.15 11.1c-.22 0-.43-.06-.61-.18-.5-.33-.67-1-.35-1.5l1.09-1.72c.11-.17.16-.38.16-.59s-.06-.41-.17-.58l-.16-.25c-.32-.5-.15-1.17.35-1.5.5-.32 1.17-.15 1.5.35l.16.25c.11.17.17.38.17.58s-.06.41-.16.59l-1.09 1.72c-.18.28-.48.45-.8.45zm-4.3 0c-.22 0-.43-.06-.61-.18-.5-.33-.67-1-.35-1.5l1.09-1.72c.11-.17.16-.38.16-.59s-.06-.41-.17-.58l-.16-.25c-.32-.5-.15-1.17.35-1.5.5-.32 1.17-.15 1.5.35l.16.25c.11.17.17.38.17.58s-.06.41-.16.59l-1.09 1.72c-.18.28-.48.45-.8.45z"/></svg>Waze</a>
                </div>
            </div>
            {lastUpdated && <p className="text-xs text-gray-400 text-center mt-2">Last updated: {lastUpdated.toLocaleTimeString()}</p>}
        </div>
    );
};

const ChatModal = ({ order, isOpen, onClose }) => {
    const [newMessage, setNewMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => { if (isOpen) { setTimeout(() => inputRef.current?.focus(), 100); } }, [isOpen]);
    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    useEffect(() => {
        if (!isOpen || !order) return;
        const chatRoomId = order.id;
        const messagesCollectionRef = collection(db, 'chat_rooms', chatRoomId, 'messages');
        const q = query(messagesCollectionRef, orderBy("timestamp", "asc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), timestamp: doc.data().timestamp?.toDate() })));
        }, (error) => console.error("Error listening to messages:", error));
        return () => unsubscribe();
    }, [isOpen, order]);

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (newMessage.trim() === "" || !order) return;
        const currentMessage = newMessage;
        setNewMessage("");
        const chatRoomId = order.id;
        const messagesCollectionRef = collection(db, 'chat_rooms', chatRoomId, 'messages');
        const chatRoomDocRef = doc(db, 'chat_rooms', chatRoomId);
        try {
            await addDoc(messagesCollectionRef, { text: currentMessage, sender: "customer", timestamp: serverTimestamp() });
            const chatRoomMetadata = { metadata: { customerName: order.hauler || 'Unknown Customer', plateNumber: order.plateNumber || 'N/A', lastMessage: currentMessage, lastMessageTimestamp: serverTimestamp(), isReadByAdmin: false } };
            await setDoc(chatRoomDocRef, chatRoomMetadata, { merge: true });
        } catch (error) {
            console.error("ERROR SENDING MESSAGE:", error);
            alert(`Nagkaroon ng error sa pag-send: ${error.message}`);
            setNewMessage(currentMessage);
        }
    };
    
    const handleKeyPress = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } };
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg flex flex-col" style={{height: '70vh'}}>
                <div className="p-4 border-b flex justify-between items-center"><h3 className="text-xl font-semibold">Chat Support</h3><button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl">×</button></div>
                <div className="p-4 flex-grow overflow-y-auto bg-gray-50">
                    <div className="space-y-4">
                        {messages.length > 0 ? messages.map((msg) => (
                            <div key={msg.id} className={`flex flex-col ${msg.sender === 'customer' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'customer' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>{msg.text}</div>
                                <p className="text-xs text-gray-400 mt-1 px-1">{msg.timestamp ? msg.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : 'Sending...'}</p>
                            </div>
                        )) : <p className="text-center text-gray-400">No messages yet. Start the conversation!</p>}
                        <div ref={messagesEndRef} />
                    </div>
                </div>
                <form onSubmit={handleSendMessage} className="p-4 border-t bg-white">
                    <div className="flex items-center space-x-2">
                        <input ref={inputRef} type="text" placeholder="Type your message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyPress={handleKeyPress} className="w-full px-4 py-2 border border-gray-300 rounded-full focus:ring-red-500 focus:border-red-500" />
                        <button type="submit" disabled={!newMessage.trim()} className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold p-3 rounded-full transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};