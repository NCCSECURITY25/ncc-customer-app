import React, { useState, useEffect } from 'react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase'; 

// Import ng mga components na ginawa natin
import { Header } from './components/Header';
import { Tabs } from './components/Tabs';
import { PlaceOrderTab } from './features/place-order/PlaceOrderTab';
import { OrderStatusTab } from './features/order-status/OrderStatusTab';
import backgroundImage from './background.jpg'; // I-import ang inyong background image

// --- Main App Component ---
export default function App() {
    const [activeTab, setActiveTab] = useState('placeOrder');
    const [isAuthReady, setIsAuthReady] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setIsAuthReady(true);
            } else {
                signInAnonymously(auth).catch(error => {
                    console.error("Anonymous Auth Error:", error)
                });
            }
        });
        return () => unsubscribe();
    }, []);

    const appStyle = {
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 font-sans" style={appStyle}>
            {/* Nagdagdag tayo ng semi-transparent na overlay para mas madaling basahin ang text */}
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            
            {/* Ang z-10 ay para masigurong nasa ibabaw ng overlay ang ating app content */}
            <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-xl overflow-hidden z-10">
                <Header />
                <div className="p-6 md:p-8">
                    <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
                    <div className="mt-8">
                        {activeTab === 'placeOrder' 
                            ? <PlaceOrderTab isAuthReady={isAuthReady} /> 
                            : <OrderStatusTab isAuthReady={isAuthReady} />
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}