import React from 'react';

export const Tabs = ({ activeTab, setActiveTab }) => {
    const tabClass = (tabName) =>
        `whitespace-nowrap pb-3 px-1 border-b-2 font-semibold text-sm cursor-pointer transition-all duration-300 ` +
        (activeTab === tabName ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700');

    return (
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                <button onClick={() => setActiveTab('placeOrder')} className={tabClass('placeOrder')}>Place Order</button>
                <button onClick={() => setActiveTab('orderStatus')} className={tabClass('orderStatus')}>Order Status</button>
            </nav>
        </div>
    );
};