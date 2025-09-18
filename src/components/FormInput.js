import React from 'react';

export const FormInput = ({ label, name, icon, ...props }) => (
    <div>
        {label && <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
        <div className="relative">
            {icon && <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">{icon}</span>}
            <input
                id={name}
                name={name}
                {...props}
                className={`w-full ${icon ? 'pl-10' : 'px-4'} py-2 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500`}
            />
        </div>
    </div>
);