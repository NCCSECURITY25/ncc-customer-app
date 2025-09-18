    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError('Failed to log in. Please check your email and password.');
            console.error(err);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center p-4" style={{ background: "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1773&q=80') no-repeat center center fixed", backgroundSize: 'cover' }}>
            <div className="absolute inset-0 bg-gray-900 bg-opacity-60 z-0"></div>
            <div className="relative w-full max-w-md mx-auto z-10">
                <div className="rounded-2xl shadow-2xl p-8" style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.2)'}}>
                    <div>
                        <h1 className="text-3xl font-bold text-white text-center mb-6">Admin Login</h1>
                        <form onSubmit={handleLogin}>
                            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-white/20 text-white placeholder-gray-300 border border-transparent rounded-lg py-3 px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-white/20 text-white placeholder-gray-300 border border-transparent rounded-lg py-3 px-4 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition duration-300">Login</button>
                        </form>
                    </div>
                    {error && <p className="text-center text-red-300 mt-4">{error}</p>}
                </div>
            </div>
        </div>
    );
};

// --- Reusable Sub-Components (Defined before they are used) ---
const StatCard = ({ title, stats }) => ( <div className="bg-white p-4 rounded-lg shadow-sm"> <h4 className="text-sm font-medium text-gray-500">{title}</h4> <div className="mt-4 grid grid-cols-3 gap-4 text-center"> <div><p className="text-3xl font-bold text-gray-800">{stats[0]}</p><p className="text-xs text-gray-500">1st</p></div> <div><p className="text-3xl font-bold text-gray-800">{stats[1]}</p><p className="text-xs text-gray-500">2nd</p></div> <div><p className="text-3xl font-bold text-gray-800">{stats[2]}</p><p className="text-xs text-gray-500">3rd</p></div> </div> </div> );
const AnalyticsCard = ({ title, value, color = 'text-blue-600' }) => ( <div className="bg-white p-6 rounded-lg shadow-sm"> <h4 className="text-md font-medium text-gray-500">{title}</h4> <p className={`text-4xl font-bold mt-2 ${color}`}>{value}</p> </div> );
const DateFilterComponent = ({ onFilterChange }) => {
    const [filterType, setFilterType] = useState('daily');
    const [customDates, setCustomDates] = useState({ start: new Date().toISOString().slice(0, 10), end: new Date().toISOString().slice(0, 10) });
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const years = Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => 1950 + i).reverse();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    useEffect(() => {
        let startDate, endDate;
        switch (filterType) {
            case 'daily': startDate = new Date(); endDate = new Date(); break;
            case 'weekly': startDate = new Date(); startDate.setDate(startDate.getDate() - startDate.getDay()); endDate = new Date(startDate); endDate.setDate(startDate.getDate() + 6); break;
            case 'monthly': startDate = new Date(selectedYear, selectedMonth, 1); endDate = new Date(selectedYear, selectedMonth + 1, 0); break;
            case 'yearly': startDate = new Date(selectedYear, 0, 1); endDate = new Date(selectedYear, 11, 31); break;
            case 'custom': startDate = new Date(customDates.start); endDate = new Date(customDates.end); break;
            default: startDate = new Date(); endDate = new Date();
        }
        onFilterChange({ startDate, endDate });
    }, [filterType, customDates, selectedMonth, selectedYear, onFilterChange]);
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {['daily', 'weekly', 'monthly', 'yearly', 'custom'].map(f => (
                    <button key={f} onClick={() => setFilterType(f)} className={`px-4 py-2 text-sm font-medium rounded-md ${filterType === f ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
                ))}
            </div>
            {filterType === 'monthly' && (
                <div className="flex flex-wrap gap-4 items-center">
                    <select value={selectedMonth} onChange={e => setSelectedMonth(parseInt(e.target.value))} className="border border-gray-300 rounded-md py-2 px-3">{months.map((m, i) => <option key={m} value={i}>{m}</option>)}</select>
                    <select value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="border border-gray-300 rounded-md py-2 px-3">{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
                </div>
            )}
            {filterType === 'yearly' && (
                <div className="flex flex-wrap gap-4 items-center">
                    <select value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="border border-gray-300 rounded-md py-2 px-3">{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
                </div>
            )}
            {filterType === 'custom' && (
                <div className="flex flex-wrap gap-4 items-center">
                    <input type="date" value={customDates.start} onChange={e => setCustomDates(d => ({ ...d, start: e.target.value }))} className="border border-gray-300 rounded-md py-2 px-3" />
                    <span>to</span>
                    <input type="date" value={customDates.end} onChange={e => setCustomDates(d => ({ ...d, end: e.target.value }))} className="border border-gray-300 rounded-md py-2 px-3" />
                </div>
            )}
        </div>
    );
};
const OrdersTable = ({ orders, onEditClick, isIncoming = false }) => {
    const StatusBadge = ({ status }) => {
        const colors = {'Parking Queue':'bg-yellow-100 text-yellow-800','Packhouse Queue':'bg-blue-100 text-blue-800','Completed':'bg-green-100 text-green-800','Scheduled':'bg-indigo-100 text-indigo-800', 'Order Received': 'bg-pink-100 text-pink-800'};
        return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
    };
    const formatTimestampCell = (ts) => (ts && typeof ts.toDate === 'function' ? ts.toDate().toLocaleString() : ts || '-');
    const tableHeaders = isIncoming ? ['Date Registered', 'Time Registered', 'Hauler', 'Plate No.', "Driver's Name", 'Material Desc.', 'QTY', 'Status', 'Action'] : ['Date Registered', 'Time Registered', 'Queuing Time', 'Weigh In Date/Time', 'Weigh Out Time', 'Date Withdrawn', 'Shift Withdrawn', 'Hauler', 'Plate No.', "Driver's Name", 'Trucking', 'CP #', 'DR No.', 'Material Desc.', 'QTY', 'Status', 'Action'];
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50"><tr>{tableHeaders.map(h => <th key={h} className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {orders.length > 0 ? orders.map((order) => (
                        <tr key={order.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.dateRegistered?.toLocaleDateString() || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.dateRegistered?.toLocaleTimeString() || 'N/A'}</td>
                            {!isIncoming && <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{formatTimestampCell(order.queuingTime)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{formatTimestampCell(order.weighInTime)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{formatTimestampCell(order.weighOutTime)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{formatTimestampCell(order.dateWithdrawn)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{order.shiftWithdrawn || '-'}</td>
                            </>}
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.hauler}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.plateNumber}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.driverName}</td>
                            {!isIncoming && <>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{order.trucking || '-'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{order.driverCp}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{order.drNo || '-'}</td>
                            </>}
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.product}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">{order.quantity}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm"><StatusBadge status={order.status} /></td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium"><button onClick={() => onEditClick(order)} className="text-indigo-600 hover:text-indigo-900">Edit</button></td>
                        </tr>
                    )) : (<tr><td colSpan={tableHeaders.length} className="text-center py-10 text-gray-500">No orders found.</td></tr>)}
                </tbody>
            </table>
        </div>
    );
};
const EditOrderModal = ({ order, onClose, onSave }) => {
    const [formData, setFormData] = useState(order);
    const orderStatuses = ['Order Received', 'Order Approved', 'In Queue', 'Prepare for Weigh-in', 'Cleared for Entry', 'Loading Cement', 'Order Completed', 'Waiting - Parking Full'];
    const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 border-b"><h3 className="text-xl font-semibold">Edit Order: {order.hauler} - {order.plateNumber}</h3></div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries({ hauler: 'Hauler', plateNumber: 'Plate No.', driverName: "Driver's Name", trucking: 'Trucking', driverCp: 'CP #', drNo: 'DR No.', quantity: 'QTY', queuingTime: 'Queuing Time', weighInTime: 'Weigh-In Time', weighOutTime: 'Weigh-Out Time', dateWithdrawn: 'Date Withdrawn', shiftWithdrawn: 'Shift Withdrawn' }).map(([key, label]) => (
                            <div key={key}><label className="block text-sm font-medium text-gray-700">{label}</label><input type="text" name={key} value={formData[key] || ''} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"/></div>
                        ))}
                        <div><label className="block text-sm font-medium text-gray-700">Status</label><select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">{orderStatuses.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 text-right space-x-2"><button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button><button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">Save Changes</button></div>
                </form>
            </div>
        </div>
    );
};
const QueueColumn = ({ title, orders }) => ( <div className="bg-black bg-opacity-20 rounded-lg p-4"> <h3 className="font-semibold text-lg border-b border-blue-700 pb-2 mb-4">{title}</h3> <div className="space-y-3"> {orders.length > 0 ? orders.map((order, index) => ( <div key={order.id} className="bg-blue-800 p-3 rounded-md flex justify-between items-center"> <div> <p className="font-bold">{index + 1}. {order.plateNumber}</p> <p className="text-xs text-blue-300">{order.hauler}</p> </div> <span className="text-sm font-semibold bg-yellow-500 text-yellow-900 px-2 py-0.5 rounded-full">{order.status}</span> </div> )) : <p className="text-center text-blue-300 py-8">Queue is empty.</p>} </div> </div> );

// --- Page Components (Defined before Dashboard) ---
const DashboardComponent = ({ orders }) => {
    const [activeCategory, setActiveCategory] = useState(productCategories[0].name);
    const [activeProduct, setActiveProduct] = useState(productCategories[0].products[0].name);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const handleEditClick = (order) => {
        const initialFormData = { ...order };
        Object.keys(initialFormData).forEach(key => {
            const value = initialFormData[key];
            if (value && typeof value.toDate === 'function') initialFormData[key] = value.toDate().toLocaleString();
        });
        setSelectedOrder(initialFormData);
        setIsModalOpen(true);
    };
    const handleModalClose = () => { setIsModalOpen(false); setSelectedOrder(null); };
    const handleModalSave = async (updatedData) => {
        if (!selectedOrder) return;
        const orderDocRef = doc(db, ORDERS_COLLECTION_PATH, selectedOrder.id);
        try {
            const { id, dateRegistered, createdAt, ...dataToSave } = updatedData;
            await updateDoc(orderDocRef, dataToSave);
            alert('Order updated successfully!');
            handleModalClose();
        } catch (error) {
            console.error("Error updating order: ", error);
            alert(`Failed to update order. Error: ${error.message}`);
        }
    };
    const handleCategoryClick = (categoryName) => {
        setActiveCategory(categoryName);
        const newCategory = productCategories.find(cat => cat.name === categoryName);
        if (newCategory) setActiveProduct(newCategory.products[0].name);
    };
    const isToday = (d) => d ? d.toDateString() === new Date().toDateString() : false;
    const activeOrders = orders.filter(o => o.status !== 'Order Completed');
    const filteredOrders = activeOrders.filter(o => o.product?.startsWith(activeProduct));
    const inLineStatuses = ['Order Approved', 'In Queue', 'Prepare for Weigh-in', 'Cleared for Entry', 'Loading Cement', 'Waiting - Parking Full'];
    const trucksInLine = activeOrders.filter(o => inLineStatuses.includes(o.status)).length;
    const trucksServedToday = orders.filter(o => o.status === 'Completed' && isToday(o.dateRegistered)).length;
    const getProductColorClasses = (c, a) => ({red:{a:'bg-red-600 text-white',i:'bg-red-100 text-red-700 hover:bg-red-200'},blue:{a:'bg-blue-600 text-white',i:'bg-blue-100 text-blue-700 hover:bg-blue-200'},yellow:{a:'bg-yellow-500 text-white',i:'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'},gray:{a:'bg-gray-600 text-white',i:'bg-gray-100 text-gray-700 hover:bg-gray-200'},slate:{a:'bg-slate-600 text-white',i:'bg-slate-100 text-slate-700 hover:bg-slate-200'}}[c] || {a:'',i:''})[a?'a':'i'];
    return (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="flex flex-wrap space-x-4 border-b pb-2">{productCategories.map(c=><button key={c.name} onClick={()=>handleCategoryClick(c.name)} className={`px-3 py-1 text-sm font-semibold rounded-md mb-2 ${activeCategory===c.name?'text-white bg-blue-600':'text-gray-600 bg-gray-100 hover:bg-gray-200'}`}>{c.name}</button>)}</div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 pt-3">{productCategories.find(c=>c.name===activeCategory)?.products.map(p=><button key={p.name} onClick={()=>setActiveProduct(p.name)} className={`px-3 py-1 text-sm font-medium rounded-full transition-colors duration-200 ${getProductColorClasses(p.color,activeProduct===p.name)}`}>{p.name}</button>)}</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard title="NUMBER OF TRUCKS IN LINE (WAITING)" stats={[trucksInLine, 0, 0]} />
                <StatCard title="NUMBER OF TRUCKS SERVED (TODAY)" stats={[trucksServedToday, 0, 0]} />
            </div>
            <div className="bg-white rounded-lg shadow-sm overflow-hidden"><OrdersTable orders={filteredOrders} onEditClick={handleEditClick} /></div>
            {isModalOpen && <EditOrderModal order={selectedOrder} onClose={handleModalClose} onSave={handleModalSave} />}
        </div>
    );
};
const IncomingOrdersComponent = ({ orders }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const incomingOrders = useMemo(() => {
        const statusesToView = ['Order Received', 'Waiting - Parking Full'];
        return orders.filter(o => statusesToView.includes(o.status)).sort((a, b) => (a.dateRegistered || 0) - (b.dateRegistered || 0));
    }, [orders]);
    const handleEditClick = (order) => { 
        const initialFormData = { ...order };
        Object.keys(initialFormData).forEach(key => {
            const value = initialFormData[key];
            if (value && typeof value.toDate === 'function') initialFormData[key] = value.toDate().toLocaleString();
        });
        setSelectedOrder(initialFormData);
        setIsModalOpen(true);
    };
    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
    };
    const handleModalSave = async (updatedData) => {
        if (!selectedOrder) return;
        const orderDocRef = doc(db, ORDERS_COLLECTION_PATH, selectedOrder.id);
        try {
            const { id, dateRegistered, createdAt, ...dataToSave } = updatedData;
            await updateDoc(orderDocRef, dataToSave);
            alert('Order updated successfully!');
            handleModalClose();
        } catch (error) {
            console.error("Error updating order: ", error);
            alert('Failed to update order.');
        }
    };
    return (
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Incoming Orders for Approval</h2>
            <p className="text-sm text-gray-500 mb-4">These orders are waiting for your approval. Click "Edit" to change their status to "Order Approved".</p>
            <div className="overflow-x-auto"><OrdersTable orders={incomingOrders} onEditClick={handleEditClick} isIncoming={true} /></div>
            {isModalOpen && <EditOrderModal order={selectedOrder} onClose={handleModalClose} onSave={handleModalSave} />}
        </div>
    );
};
const DigitalDisplayComponent = ({ orders }) => {
    const waitingOutsideQueue = useMemo(() => orders.filter(o => o.status === 'Waiting - Parking Full').sort((a, b) => (a.dateRegistered || 0) - (b.dateRegistered || 0)), [orders]);
    const parkingQueue = useMemo(() => orders.filter(o => o.status === 'In Queue' || o.status === 'Prepare for Weigh-in').sort((a, b) => (a.dateRegistered || 0) - (b.dateRegistered || 0)), [orders]);
    const packhouseQueue = useMemo(() => orders.filter(o => o.status === 'Cleared for Entry' || o.status === 'Loading Cement').sort((a, b) => (a.dateRegistered || 0) - (b.dateRegistered || 0)), [orders]);
    return (
        <div className="bg-blue-900 text-white p-8 rounded-lg shadow-2xl min-h-[70vh]">
            <div className="text-center mb-8"><h1 className="text-4xl font-bold">NCC Security Dashboard</h1><p className="text-blue-300">Real-time Hauler Queue & Status</p></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8"><QueueColumn title="Waiting Outside Plant" orders={waitingOutsideQueue} /><QueueColumn title="Hauler Parking Queue" orders={parkingQueue} /><QueueColumn title="Packhouse Queue" orders={packhouseQueue} /></div>
            <div className="text-center mt-12"><h2 className="text-6xl font-bold opacity-80">NCC Digital Display</h2></div>
        </div>
    );
};
// --- IBINALIK NA MGA COMPONENTS DITO ---
const ReportsComponent = ({ orders }) => {
    const [dateRange, setDateRange] = useState({ startDate: new Date(), endDate: new Date() });

    const filteredOrders = useMemo(() => {
        if (!dateRange.startDate || !dateRange.endDate) return orders;
        
        const start = new Date(dateRange.startDate);
        start.setHours(0, 0, 0, 0);

        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);

        return orders.filter(o => {
            if (!o.dateRegistered) return false;
            const orderDate = new Date(o.dateRegistered);
            return orderDate >= start && orderDate <= end;
        });
    }, [orders, dateRange]);
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Overall Orders Report</h2>
            <DateFilterComponent onFilterChange={setDateRange} />
            <div className="mt-6">
                <h3 className="text-lg font-semibold">Summary: <span className="text-blue-600">{filteredOrders.length} Orders Found</span></h3>
                <div className="mt-4 overflow-x-auto">
                    <OrdersTable orders={filteredOrders} onEditClick={() => {}} />
                </div>
            </div>
        </div>
    );
};

const AnalyticsComponent = ({ orders }) => {
    const [dateRange, setDateRange] = useState({ startDate: new Date(), endDate: new Date() });

    const filteredOrders = useMemo(() => {
        if (!dateRange.startDate || !dateRange.endDate) return orders;
        const start = new Date(dateRange.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        return orders.filter(o => {
            if (!o.dateRegistered) return false;
            const orderDate = new Date(o.dateRegistered);
            return orderDate >= start && orderDate <= end;
        });
    }, [orders, dateRange]);

    const getShift = (date) => {
        if (!date) return null;
        const hour = date.getHours();
        if (hour >= 0 && hour < 8) return '1st Shift'; // 12am to 7:59am
        if (hour >= 8 && hour < 16) return '2nd Shift'; // 8am to 3:59pm
        return '3rd Shift'; // 4pm to 11:59pm
    };

    const isBulkProduct = (productName) => {
        if (!productName) return false;
        const upperCaseName = productName.toUpperCase();
        return upperCaseName.includes('BULK') || upperCaseName.includes('TONNER');
    };
    
    const shiftData = filteredOrders.reduce((acc, order) => {
        const shift = getShift(order.dateRegistered);
        if (!shift) return acc;
        if (!acc[shift]) acc[shift] = { totalBags: 0, totalBulks: 0, truckCount: 0 };
        const quantity = order.quantity || 0;
        if (isBulkProduct(order.product)) acc[shift].totalBulks += quantity;
        else acc[shift].totalBags += quantity;
        acc[shift].truckCount += 1;
        return acc;
    }, {});

    const shifts = ['1st Shift', '2nd Shift', '3rd Shift'];
    const grandTotal = shifts.reduce((total, shift) => total + (shiftData[shift]?.totalBags || 0) + (shiftData[shift]?.totalBulks || 0), 0);
    
    const inLineStatuses = ['Order Approved', 'In Queue', 'Prepare for Weigh-in', 'Cleared for Entry', 'Loading Cement', 'Waiting - Parking Full'];
    const totalProduction = filteredOrders.filter(o=>o.status === 'Completed').reduce((sum, order) => sum + (Number(order.quantity) || 0), 0);
    const totalTrucksServed = filteredOrders.filter(o => o.status === 'Completed').length;
    const totalTrucksWaiting = filteredOrders.filter(o => inLineStatuses.includes(o.status)).length;

    const ShiftPreviewCard = ({ shiftName }) => {
        const data = shiftData[shiftName] || { totalBags: 0, totalBulks: 0 };
        const shiftTotal = data.totalBags + data.totalBulks;
        return (
            <div>
                <h4 className="font-bold text-gray-700">{shiftName}</h4>
                <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                    <div className="bg-gray-100 p-2 rounded"><p className="text-xs text-gray-500">TOTAL BAGS</p><p className="font-bold text-lg">{data.totalBags}</p></div>
                    <div className="bg-gray-100 p-2 rounded"><p className="text-xs text-gray-500">TOTAL BULKS</p><p className="font-bold text-lg">{data.totalBulks}</p></div>
                    <div className="bg-gray-200 p-2 rounded"><p className="text-xs text-gray-500">{shiftName} TOTAL</p><p className="font-bold text-lg">{shiftTotal}</p></div>
                </div>
            </div>
        );
    };
    
    return (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Filter Data</h2>
                <DateFilterComponent onFilterChange={setDateRange} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnalyticsCard title="Total Production (Bags)" value={totalProduction} />
                <AnalyticsCard title="Total Trucks Served" value={totalTrucksServed} color="text-green-500" />
                <AnalyticsCard title="Total Trucks Waiting" value={totalTrucksWaiting} color="text-yellow-500" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="font-semibold text-lg mb-4">Orders Preview</h3>
                    <div className="space-y-4">
                        <ShiftPreviewCard shiftName="1st Shift" /><ShiftPreviewCard shiftName="2nd Shift" /><ShiftPreviewCard shiftName="3rd Shift" />
                    </div>
                    <div className="text-right mt-4 font-bold text-xl">GRAND TOTAL: {grandTotal}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="font-semibold text-lg mb-4">Number of Trucks</h3>
                    <div className="space-y-3">
                       {shifts.map(shift => (<div key={shift} className="flex justify-between items-center p-3 bg-gray-50 rounded"><span className="font-medium text-gray-600">{shift}</span><span className="font-bold text-lg">{shiftData[shift]?.truckCount || 0}</span></div>))}
                       <div className="flex justify-between items-center p-3 bg-gray-200 rounded mt-4"><span className="font-bold text-gray-800">TOTAL TRUCKS PER SHIFT</span><span className="font-bold text-xl">{shifts.reduce((total, shift) => total + (shiftData[shift]?.truckCount || 0), 0)}</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DonationsComponent = () => {
    const initialFormState = {
        date: new Date().toISOString().slice(0, 10), costCenter: '', controlNo: '', requestingParty: '', address: '', cementType: 'Maxplus Red', packaging: '40kg', quantityNum: '', quantityWords: '', purpose: '', projectLocation: '', preparedBy: '', verifiedBy: '', endorsedByManager: '', endorsedByVP: '', approvedBy: ''
    };
    const [formData, setFormData] = useState(initialFormState);
    const [recentDonations, setRecentDonations] = useState([]);

    useEffect(() => {
        const q = query(collection(db, DONATIONS_COLLECTION_PATH));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const donationsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            donationsData.sort((a, b) => (b.createdAt?.toDate() || 0) - (a.createdAt?.toDate() || 0));
            setRecentDonations(donationsData);
        });
        return () => unsubscribe();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, DONATIONS_COLLECTION_PATH), {
                ...formData,
                quantityNum: Number(formData.quantityNum),
                createdAt: serverTimestamp()
            });
            alert('Donation recorded successfully!');
            setFormData(initialFormState);
        } catch (error) {
            console.error("Error saving donation: ", error);
            alert('Failed to record donation.');
        }
    };

    const FormInput = ({ label, name, ...props }) => (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
            <input id={name} name={name} value={formData[name]} onChange={handleChange} {...props} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
        </div>
    );

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="font-semibold text-lg mb-4 border-b pb-2">Cement Donation Request Form</h3>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <FormInput label="Date" name="date" type="date" />
                        <FormInput label="Cost Center" name="costCenter" />
                        <FormInput label="Control No." name="controlNo" />
                    </div>
                    
                    <fieldset className="border p-4 rounded-md">
                        <legend className="text-sm font-medium px-1">Requesting Party</legend>
                        <div className="space-y-4">
                            <FormInput label="Institution, Agency, LGU, etc." name="requestingParty" />
                            <FormInput label="Address" name="address" />
                        </div>
                    </fieldset>

                    <fieldset className="border p-4 rounded-md">
                        <legend className="text-sm font-medium px-1">Cement Bag Request</legend>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput label="Type" name="cementType" />
                            <FormInput label="Packaging" name="packaging" />
                            <FormInput label="Quantity (in Numbers)" name="quantityNum" type="number" />
                            <FormInput label="Quantity (in Words)" name="quantityWords" />
                        </div>
                    </fieldset>

                    <FormInput label="Purpose" name="purpose" />
                    <FormInput label="Project Location" name="projectLocation" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormInput label="Prepared By (Name & Dept)" name="preparedBy" />
                        <FormInput label="Checked & Verified By" name="verifiedBy" />
                        <FormInput label="Endorsed By (Dept Manager)" name="endorsedByManager" />
                        <FormInput label="Endorsed By (VP Operations)" name="endorsedByVP" />
                        <FormInput label="Approved By" name="approvedBy" />
                    </div>

                    <div className="text-right pt-4">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md">
                            Record Donation
                        </button>
                    </div>
                </form>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="font-semibold text-lg mb-4">Recent Donations</h3>
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {recentDonations.length > 0 ? recentDonations.map(d => (
                        <div key={d.id} className="p-3 border rounded-md bg-gray-50">
                            <p className="font-semibold">{d.requestingParty}</p>
                            <p className="text-sm text-gray-600">{d.quantityNum} bags of {d.cementType} for {d.purpose}</p>
                            <p className="text-xs text-gray-400 mt-1">Date: {d.date}</p>
                        </div>
                    )) : <p className="text-gray-500">No recent donations.</p>}
                </div>
            </div>
        </div>
    );
};
// --- END ---

// --- NEW CHAT COMPONENTS (Defined before Dashboard) ---
const ChatWindowAdmin = ({ chatRoomId, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const messagesEndRef = useRef(null);
    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    useEffect(() => {
        if (!chatRoomId) return;
        const q = query(collection(db, CHAT_ROOMS_COLLECTION_PATH, chatRoomId, 'messages'), orderBy("timestamp", "asc"));
        const unsubscribe = onSnapshot(q, (snapshot) => setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
        return () => unsubscribe();
    }, [chatRoomId]);
    useEffect(scrollToBottom, [messages]);
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (newMessage.trim() === "") return;
        try {
            await addDoc(collection(db, CHAT_ROOMS_COLLECTION_PATH, chatRoomId, 'messages'), { text: newMessage, sender: "admin", timestamp: serverTimestamp() });
            setNewMessage("");
        } catch (error) { console.error("Error sending admin message:", error); alert("Failed to send reply."); }
    };
    return (
        <div className="bg-white rounded-lg shadow-xl w-full flex flex-col" style={{height: '70vh'}}>
            <div className="p-4 border-b flex justify-between items-center"><h3 className="text-xl font-semibold">Conversation</h3><button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl">&times;</button></div>
            <div className="p-4 flex-grow overflow-y-auto bg-gray-50"><div className="space-y-4">{messages.map(msg => (<div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'admin' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-800'}`}>{msg.text}</div></div>))}<div ref={messagesEndRef} /></div></div>
            <form onSubmit={handleSendMessage} className="p-4 border-t bg-white"><div className="flex items-center space-x-2"><input type="text" placeholder="Type your reply..." value={newMessage} onChange={e => setNewMessage(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-full focus:ring-blue-500 focus:border-blue-500" /><button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-2 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg></button></div></form>
        </div>
    );
};
const ChatDashboardComponent = () => {
    const [chatRooms, setChatRooms] = useState([]);
    const [selectedChatRoomId, setSelectedChatRoomId] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const q = query(collection(db, CHAT_ROOMS_COLLECTION_PATH), orderBy("metadata.lastMessageTimestamp", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setChatRooms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);
    if (loading) return <div className="text-center p-10">Loading chats...</div>;
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 bg-white p-4 rounded-lg shadow-sm h-full max-h-[80vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2">Active Chats</h2>
                <div className="space-y-2">
                    {chatRooms.length > 0 ? chatRooms.map(room => ( <div key={room.id} onClick={() => setSelectedChatRoomId(room.id)} className={`p-3 rounded-md cursor-pointer border ${selectedChatRoomId === room.id ? 'bg-blue-100 border-blue-300' : 'hover:bg-gray-100 border-transparent'}`}> <p className="font-bold">{room.metadata?.customerName || 'Unknown Customer'}</p> <p className="text-sm text-gray-600 truncate">{room.metadata?.plateNumber || room.id.substring(0,8)}</p> <p className="text-xs text-gray-400 truncate mt-1">{room.metadata?.lastMessage || 'No messages yet.'}</p> </div> )) : <p className="text-center text-gray-500 py-8">No active chats.</p>}
                </div>
            </div>
            <div className="md:col-span-2">
                {selectedChatRoomId ? ( <ChatWindowAdmin chatRoomId={selectedChatRoomId} onClose={() => setSelectedChatRoomId(null)} /> ) : ( <div className="flex items-center justify-center bg-white rounded-lg shadow-sm h-full min-h-[70vh]"> <p className="text-gray-500">Select a chat from the left to view the conversation.</p> </div> )}
            </div>
        </div>
    );
};

// --- Main Dashboard Component (The one that controls everything) ---
const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newOrderCount, setNewOrderCount] = useState(0);
    const isInitialLoad = useRef(true);
    const notificationSound = useRef(null);
    useEffect(() => {
        if (typeof window.Tone !== 'undefined') {
            notificationSound.current = new window.Tone.Synth().toDestination();
        }
        const q = query(collection(db, ORDERS_COLLECTION_PATH));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ordersData = snapshot.docs.map(doc => {
                const data = doc.data();
                const dateRegistered = (data.createdAt && typeof data.createdAt.toDate === 'function') ? data.createdAt.toDate() : null;
                return { id: doc.id, ...data, dateRegistered };
            });
            setOrders(ordersData);
            const statusesToCount = ['Order Received', 'Waiting - Parking Full'];
            const incomingOrdersCount = ordersData.filter(order => statusesToCount.includes(order.status)).length;
            if (!isInitialLoad.current && incomingOrdersCount > newOrderCount) {
                if (notificationSound.current) notificationSound.current.triggerAttackRelease("C5", "8n");
                document.title = `(${incomingOrdersCount}) New Orders! - NCC Master Base`;
            }
            setNewOrderCount(incomingOrdersCount);
            setLoading(false);
            isInitialLoad.current = false;
        }, (error) => { console.error("Admin listener error:", error); setLoading(false); });
        return () => unsubscribe();
    }, [newOrderCount]);

    const handleTabChange = (tabName) => {
        setActiveTab(tabName);
        if (tabName === 'incoming') {
            document.title = "NCC Security Master Base"; 
        }
    };

    const renderContent = () => {
        if (loading) return <div className="text-center p-10">Loading Data...</div>;
        switch (activeTab) {
            case 'dashboard': return <DashboardComponent orders={orders} />;
            case 'incoming': return <IncomingOrdersComponent orders={orders} />;
            case 'chats': return <ChatDashboardComponent />;
            case 'display': return <DigitalDisplayComponent orders={orders} />;
            case 'analytics': return <AnalyticsComponent orders={orders} />;
            case 'reports': return <ReportsComponent orders={orders} />;
            case 'donations': return <DonationsComponent />;
            default: return <DashboardComponent orders={orders} />;
        }
    };
    
    return (
        <div className="bg-gray-100 min-h-screen">
            <Navbar activeTab={activeTab} setActiveTab={handleTabChange} newOrderCount={newOrderCount} />
            <main className="p-4 sm:p-6 lg:p-8">
                <div className="mt-6">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

// --- Layout Component ---
const Navbar = ({ activeTab, setActiveTab, newOrderCount }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const handleNavClick = (tabName) => {
        setActiveTab(tabName);
        setIsMenuOpen(false);
    };
    const handleLogout = () => { signOut(auth).catch(error => console.error("Logout error:", error)); };
    const navItems = [ { id: 'dashboard', label: 'Dashboard' }, { id: 'incoming', label: 'Incoming Orders' }, { id: 'chats', label: 'Chats' }, { id: 'display', label: 'Digital Display' }, { id: 'analytics', label: 'Analytics' }, { id: 'reports', label: 'Reports' }, { id: 'donations', label: 'Donations' }, ];
    return (
        <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <h1 className="text-xl font-semibold text-gray-800">NCC Security Master Base</h1>
                    <div className="hidden md:flex md:space-x-8">
                        {navItems.map(item => ( <button key={item.id} onClick={() => handleNavClick(item.id)} className={`relative px-3 py-2 font-medium text-sm rounded-md ${activeTab === item.id ? 'text-blue-700 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}> {item.label} {item.id === 'incoming' && newOrderCount > 0 && ( <span className="absolute -top-1 -right-1 flex h-5 w-5"> <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span> <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-white text-xs items-center justify-center">{newOrderCount}</span> </span> )} </button> ))}
                    </div>
                    <div className="hidden md:block"><button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md text-sm">Logout</button></div>
                    <div className="md:hidden"> 
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-500 hover:text-gray-600">
                           <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">{isMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />}</svg>
                        </button>
                    </div>
                </div>
            </div>
            {isMenuOpen && ( 
                <div className="md:hidden">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navItems.map(item => (<button key={item.id} onClick={() => handleNavClick(item.id)} className={`relative block w-full text-left px-3 py-2 rounded-md text-base font-medium ${activeTab === item.id ? 'text-white bg-blue-600' : 'text-gray-600 hover:text-white hover:bg-gray-700'}`}>{item.label}{item.id === 'incoming' && newOrderCount > 0 && (<span className="absolute top-2 right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">{newOrderCount}</span>)}</button>))}
                    </div>
                    <div className="pt-4 pb-3 border-t border-gray-200"><div className="px-2"><button onClick={handleLogout} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-white hover:bg-gray-700">Logout</button></div></div>
                </div> 
            )}
        </header>
    );
};