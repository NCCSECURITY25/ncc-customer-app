import React, { useState, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, ORDERS_COLLECTION_PATH } from '../../firebase';
import { FormInput } from '../../components/FormInput';
import { BuildingIcon, TruckIcon, UserIcon, PhoneIcon, LicensePlateIcon, BagIcon, MapPinIcon } from '../../components/icons';

// --- Itawag ang ating mga Cloud Functions ---
const findScheduleCallable = httpsCallable(functions, 'findAvailableSchedule');
const submitOrderCallable = httpsCallable(functions, 'submitOrder');

// --- Product Data ---
const productTypes = {
    Bags: { capacity: 15, products: [ "MAXPLUS RED - 40 KGS", "MAXPLUS BLUE - 40 KGS", "MAXPLUS KRAFT - 40 KGS", "SUPREME RED - 40 KGS", "SUPREME BLUE - 40 KGS", "SUPREME KRAFT - 40 KGS" ] },
    Bulk: { capacity: 10, products: [ "MAXPRO BULK - 40 KGS", "MAXPRO TONNER - 40 KGS", "SUPREME BULK - 40 KGS", "SUPREME TONNER - 40 KGS" ] }
};
const allProducts = [...productTypes.Bags.products, ...productTypes.Bulk.products];

const getProductInfo = (productName) => {
    if (!productName) return { type: null, capacity: 0 };
    if (productTypes.Bags.products.includes(productName)) return { type: 'Bags', capacity: productTypes.Bags.capacity };
    if (productTypes.Bulk.products.includes(productName)) return { type: 'Bulk', capacity: productTypes.Bulk.capacity };
    return { type: null, capacity: 0 };
};

export const PlaceOrderTab = ({ isAuthReady }) => {
    const [formData, setFormData] = useState({ poName: '', trucking: '', plateNumber: '', driverName: '', driverCp: '', product: allProducts[0], quantity: '', destination: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [categoryQueueCounts, setCategoryQueueCounts] = useState({ Bags: 0, Bulk: 0 });
    const [specificProductQueue, setSpecificProductQueue] = useState(0);
    const [hasAgreed, setHasAgreed] = useState(false);
    const [schedule, setSchedule] = useState({ loading: true, slot: null, error: null });

    const inQueueStatuses = ["Order Approved", "In Queue", "Prepare for Weigh-in", "Cleared for Entry", "Loading Cement", "Waiting - Parking Full"];

    const fetchSchedule = async () => {
        setSchedule({ loading: true, slot: null, error: null });
        try {
            console.log("Calling findAvailableSchedule function...");
            const result = await findScheduleCallable();
            const availableSlot = new Date(result.data.availableSlot);
            console.log("Schedule found:", availableSlot);
            setSchedule({ loading: false, slot: availableSlot, error: null });
        } catch (error) {
            console.error("Error fetching schedule:", error);
            setSchedule({ loading: false, slot: null, error: error.message });
        }
    };

    useEffect(() => {
        if (isAuthReady) {
            fetchSchedule();
        }
    }, [isAuthReady]);
    
    // Listeners for live queue counts (unchanged)
    useEffect(() => {
        if (!isAuthReady) return;
        const createListener = (category) => {
            const q = query(collection(db, ORDERS_COLLECTION_PATH), where("productCategory", "==", category), where("status", "in", inQueueStatuses));
            return onSnapshot(q, (snapshot) => { setCategoryQueueCounts(prev => ({ ...prev, [category]: snapshot.size })); });
        };
        const unsubscribeBags = createListener('Bags');
        const unsubscribeBulk = createListener('Bulk');
        return () => { unsubscribeBags(); unsubscribeBulk(); };
    }, [isAuthReady]);

    useEffect(() => {
        if (!isAuthReady || !formData.product) return;
        const q = query(collection(db, ORDERS_COLLECTION_PATH), where("product", "==", formData.product), where("status", "in", inQueueStatuses));
        const unsubscribe = onSnapshot(q, (snapshot) => { setSpecificProductQueue(snapshot.size); });
        return () => unsubscribe();
    }, [isAuthReady, formData.product]);


    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!schedule.slot) { alert("Please wait for a schedule to be assigned."); return; }
        if (!hasAgreed) { alert("Paki-check ang Data Privacy consent bago magpatuloy."); return; }
        if (!formData.poName || !formData.plateNumber || !formData.driverName || !formData.quantity || !formData.driverCp) {
            alert("Pakiusap, punan ang lahat ng kinakailangang field."); return;
        }
        const phoneRegex = /^09\d{9}$/;
        if (!phoneRegex.test(formData.driverCp)) {
            alert("Pakiusap, ilagay ang tamang 11-digit na cellphone number para sa Driver CP # (hal. 09123456789)."); return;
        }
        setIsSubmitting(true);
        
        const productInfo = getProductInfo(formData.product);
        const dataToSend = {
            hauler: formData.poName,
            trucking: formData.trucking,
            plateNumber: formData.plateNumber,
            driverName: formData.driverName,
            driverCp: formData.driverCp,
            product: formData.product,
            productCategory: productInfo.type,
            quantity: formData.quantity,
            destination: formData.destination,
            status: 'Scheduled',
            scheduledAt: schedule.slot,
        };

        try {
            await submitOrderCallable(dataToSend);
            alert(`Matagumpay na na-schedule ang iyong order para sa:\n\n${schedule.slot.toLocaleString()}\n\nI-check ang Order Status tab para sa updates.`);
            setFormData({ poName: '', trucking: '', plateNumber: '', driverName: '', driverCp: '', product: allProducts[0], quantity: '', destination: '' });
            setHasAgreed(false);
            fetchSchedule(); // Get a new schedule for the next order
        } catch (error) {
            console.error("Error calling submitOrder function: ", error);
            alert(`Nagkaroon ng problema: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const productInfo = getProductInfo(formData.product);
    const categoryCount = categoryQueueCounts[productInfo.type] || 0;
    const isParkingFull = categoryCount >= productInfo.capacity;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <TravelTimeEstimator />
             <div className="p-4 border rounded-lg text-center bg-indigo-50 border-indigo-200">
                <p className="font-semibold text-indigo-800">Your Schedule</p>
                {schedule.loading && <p className="text-lg font-bold text-indigo-600 animate-pulse">Finding available schedule...</p>}
                {schedule.error && <p className="text-lg font-bold text-red-600">Error: {schedule.error}</p>}
                {schedule.slot && (
                    <p className="text-lg font-bold text-indigo-600">
                        {schedule.slot.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}
                        <br/>
                        {schedule.slot.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </p>
                )}
                <p className="text-xs text-gray-500 mt-1">This is your estimated time of entry. Please arrive beforehand.</p>
            </div>
            <div className={`p-3 border rounded-lg text-center ${isParkingFull ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'}`}>
                <p className="font-semibold text-blue-800">Haulers Parking ({productInfo.type})</p>
                <p className={`text-lg font-bold ${isParkingFull ? 'text-red-600' : 'text-green-600'}`}> Available Slots (Real-time): {Math.max(0, productInfo.capacity - categoryCount)} / {productInfo.capacity} </p>
            </div>
             <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-center">
                 <p className="font-semibold text-gray-700">Kasalukuyang Pila para sa</p>
                 <p className="font-bold text-gray-800">{formData.product}</p>
                 <p className="text-2xl font-bold text-gray-900">{specificProductQueue}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput label="Hauler / Company Name" name="poName" value={formData.poName} onChange={handleChange} placeholder="E.g., Mega Builders Inc." icon={<BuildingIcon />} />
                <FormInput label="Trucking" name="trucking" value={formData.trucking} onChange={handleChange} placeholder="E.g., ABC Trucking" icon={<TruckIcon />} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 pt-4 border-t">Detalye ng Order</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput label="Pangalan ng Driver" name="driverName" value={formData.driverName} onChange={handleChange} placeholder="Hal. Juan Dela Cruz" icon={<UserIcon />} />
                <FormInput label="CP # ng Driver" name="driverCp" value={formData.driverCp} onChange={handleChange} placeholder="Hal. 09123456789" icon={<PhoneIcon />} type="tel" maxLength="11" />
                <FormInput label="Truck Plate Number" name="plateNumber" value={formData.plateNumber} onChange={handleChange} placeholder="Hal. ABC 1234" icon={<LicensePlateIcon />} />
                <div>
                    <label htmlFor="product" className="block text-sm font-medium text-gray-700 mb-1">Produkto</label>
                    <select id="product" name="product" value={formData.product} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 bg-white">
                        {allProducts.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
            </div>
            <FormInput label="Destination" name="destination" value={formData.destination} onChange={handleChange} placeholder="e.g., Manila Site" icon={<MapPinIcon />} />
            <FormInput label="Dami (Bags)" name="quantity" type="number" value={formData.quantity} onChange={handleChange} placeholder="" icon={<BagIcon />} />
            <div className="pt-2">
                <label className="flex items-start text-gray-600">
                    <input type="checkbox" checked={hasAgreed} onChange={() => setHasAgreed(!hasAgreed)} className="mt-1 h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500" />
                    <span className="ml-2 text-sm"> Sumasang-ayon ako sa pagkolekta at pagproseso ng aking personal na data para sa layunin ng order na ito, alinsod sa Data Privacy Act. </span>
                </label>
            </div>
            <div className="flex justify-end pt-2">
                <button type="submit" disabled={isSubmitting || !isAuthReady || !hasAgreed || schedule.loading || schedule.error} className="bg-gray-700 hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg transition duration-300">
                    {isSubmitting ? 'Nagpapadala...' : 'Ipadala ang Order'}
                </button>
            </div>
        </form>
    );
};

const TravelTimeEstimator = () => { /* ... existing code, unchanged ... */ };