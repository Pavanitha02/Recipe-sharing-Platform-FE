import React from 'react';

export default function Settings({ user }) {
    if (!user) return <div className="page-container">Please login to view settings.</div>;

    return (
        <div className="page-container">
            <div className="section-header">
                <h2>Settings</h2>
            </div>
            <p>Manage your account preferences.</p>
        </div>
    );
}
