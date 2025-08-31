'use client';

import React, { useState, useEffect } from 'react';
import styles from './TabGenerator.module.css';

interface Tab {
    id: number;
    title: string;
    content: string;
}

const TabGenerator: React.FC = () => {
    const [tabs, setTabs] = useState<Tab[]>([
        { id: 1, title: 'Step 1', content: 'Add your content for Step 1 here.'}
    ]);
    const [activeTabId, setActiveTabId] = useState<number>(1);
    const [generatedCode, setGeneratedCode] = useState<string>('');
    const [copyButtonText, setCopyButtonText] = useState<string>('Copy Code');

    const activeTab = tabs.find(tab => tab.id === activeTabId);

    // Load tabs from localStorage on mount
    useEffect(() => {
        const savedTabs = localStorage.getItem('tabGeneratorTabs');
        if (savedTabs) {
            try {
                const parsedTabs = JSON.parse(savedTabs);
                setTabs(parsedTabs);
                setActiveTabId(parsedTabs[0]?.id || 1);
            } catch (error) {
                console.error('Failed to load tabs from localStorage:', error);
            }
        }
    }, []);

    // Save tabs to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('tabGeneratorTabs', JSON.stringify(tabs));
    }, [tabs]);

    const handleAddTab = () => {
        // Check if we've reached the maximum number of tabs
        if (tabs.length >= 15) {
            alert('Maximum of 15 tabs allowed');
            return;
        }
        
        // Find the next available step number (filling gaps)
        const existingStepNumbers = tabs
            .map(tab => {
                const match = tab.title.match(/^Step (\d+)$/);
                return match ? parseInt(match[1]) : null;
            })
            .filter(num => num !== null) as number[];
        
        let nextStepNumber = 1;
        for (let i = 1; i <= 15; i++) {
            if (!existingStepNumbers.includes(i)) {
                nextStepNumber = i;
                break;
            }
        }
        
        const newId = tabs.length > 0 ? Math.max(...tabs.map(tab => tab.id)) + 1 : 1;
        const newTab: Tab = {
            id: newId,
            title: `Step ${nextStepNumber}`,
            content: `Add your content for Step ${nextStepNumber} here.`
        };
        setTabs([...tabs, newTab]);
        setActiveTabId(newId);
    };

    const handleRemoveTab = (idToRemove: number) => {
        if (tabs.length <= 1) return;
        const updatedTabs = tabs.filter(tab => tab.id !== idToRemove);
        setTabs(updatedTabs);
        if (activeTabId === idToRemove) {
            setActiveTabId(updatedTabs[0]?.id || 0);
        }
    };

    const handleUpdateTab = (field: 'title' | 'content', value: string) => {
        setTabs(tabs.map(tab =>
            tab.id === activeTabId ? {...tab, [field]: value } : tab
        ));
    };
    
    const handleGenerateCode = () => {
        const createTabId = (title: string): string => title.replace(/\s+/g, '');

        const tabLinks = tabs.map((tab, index) => 
            `<a href="#${createTabId(escapeHtml(tab.title))}" 
               role="tab" 
               aria-selected="${index === 0 ? 'true' : 'false'}" 
               aria-controls="${createTabId(escapeHtml(tab.title))}"
               tabindex="${index === 0 ? '0' : '-1'}"
               style="color: #0d6efd; text-decoration: none; border: 1px solid transparent; border-top-left-radius: 0.375rem; border-top-right-radius: 0.375rem; padding: 0.5rem 1rem; margin-bottom: -1px; display: inline-block;" 
               onclick="openTab(event, '${createTabId(escapeHtml(tab.title))}', this)">
                ${escapeHtml(tab.title)}
            </a>`
        ).join('\n        ');

        const tabContents = tabs.map((tab, index) => 
            `<article id="${createTabId(escapeHtml(tab.title))}" 
                      role="tabpanel" 
                      aria-labelledby="${createTabId(escapeHtml(tab.title))}-tab"
                      aria-hidden="${index === 0 ? 'false' : 'true'}"
                      data-tab-content="true" 
                      style="display: ${index === 0 ? 'block' : 'none'}; padding: 1rem; border: 1px solid #dee2e6; border-top: none; background-color: #fff;">
                <header>
                    <h2 style="margin-top: 0; color: #333; font-size: 1.5rem;">${escapeHtml(tab.title)}</h2>
                </header>
                <div style="line-height: 1.6; color: #555;">
                    ${escapeHtml(tab.content).replace(/\n/g, '<br>')}
                </div>
            </article>`
        ).join('\n        ');

        const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Navigation Tabs</title>
</head>
<body style="font-family: Arial, sans-serif; padding: 1.5rem; margin: 0;">

<header>
    <h1>Navigation Tabs</h1>
</header>

<main>
    <nav role="tablist" style="display: flex; flex-wrap: wrap; list-style: none; padding-left: 0; margin-bottom: 0; border-bottom: 1px solid #dee2e6;">
        ${tabLinks}
    </nav>

    <section style="margin-top: 0;">
        ${tabContents}
    </section>
</main>

<script>
    // HTML5 compliant JavaScript with modern practices
    (function() {
        'use strict';
        
        /**
         * Opens a tab and updates the UI accordingly
         * @param {Event} evt - The click event
         * @param {string} tabName - The ID of the tab content to show
         * @param {HTMLElement} elmnt - The clicked link element
         */
        window.openTab = function(evt, tabName, elmnt) {
            evt.preventDefault();
            
            // Get all tab content panels
            const tabContents = document.querySelectorAll('[data-tab-content="true"]');
            const tabLinks = document.querySelectorAll('nav[role="tablist"] a');
            
            // Hide all tab content panels and update ARIA
            Array.from(tabContents).forEach(function(content) {
                content.style.display = 'none';
                content.setAttribute('aria-hidden', 'true');
            });
            
            // Reset styles and ARIA for all tab links
            Array.from(tabLinks).forEach(function(link) {
                link.style.borderColor = 'transparent';
                link.style.borderBottomColor = 'transparent';
                link.style.backgroundColor = 'transparent';
                link.style.color = '#0d6efd';
                link.setAttribute('aria-selected', 'false');
                link.setAttribute('tabindex', '-1');
            });
            
            // Show the selected tab content
            const selectedTab = document.getElementById(tabName);
            if (selectedTab) {
                selectedTab.style.display = 'block';
                selectedTab.setAttribute('aria-hidden', 'false');
            }
            
            // Apply active styles to the clicked link
            elmnt.style.backgroundColor = '#fff';
            elmnt.style.borderColor = '#dee2e6 #dee2e6 #fff';
            elmnt.style.color = '#495057';
            elmnt.setAttribute('aria-selected', 'true');
            elmnt.setAttribute('tabindex', '0');
        };

        // Automatically activate the first tab when the page loads
        document.addEventListener('DOMContentLoaded', function() {
            const firstTabLink = document.querySelector('nav[role="tablist"] a');
            if (firstTabLink) {
                firstTabLink.click();
            }
        });
    })();
</script>
   
</body>
</html>`;
        setGeneratedCode(htmlTemplate.trim());
    };

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(generatedCode);
            setCopyButtonText('Copied!');
        } catch (err) {
            setCopyButtonText('Failed to copy');
        }
        setTimeout(() => setCopyButtonText('Copy Code'), 2000);
    };

    const escapeHtml = (text: string): string => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    return (
        <div className={styles.container}>
            <div className={styles.mainContent}>
                <div className={styles.tabHeaders}>
                    <div className={styles.headerActions}>
                        <h3>Tab Headers</h3>
                        <button 
                            onClick={handleAddTab} 
                            className={styles.addButton} 
                            aria-label="Add new tab"
                            disabled={tabs.length >= 15}
                            title={tabs.length >= 15 ? "Maximum 15 tabs allowed" : "Add new tab"}
                        >+</button>
                    </div>
                    <ul className={styles.tabList}>
                        {tabs.map((tab) => (
                            <li
                                key={tab.id}
                                className={tab.id === activeTabId ? styles.activeTab : styles.tabItem}
                                onClick={() => setActiveTabId(tab.id)}
                            >
                                <span>{tab.title}</span>
                                {tabs.length > 1 && (
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveTab(tab.id);
                                        }} 
                                        className={styles.removeButton}
                                        aria-label={`Remove ${tab.title}`}
                                    >×</button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>

                {activeTab && (
                    <div className={styles.tabContent}>
                        <h3>Tab Content</h3>
                        <div className={styles.inputGroup}>
                            <label htmlFor="tabTitle">Tab Title</label>
                            <input
                                type="text"
                                id="tabTitle"
                                className={styles.inputField}
                                value={activeTab.title}
                                onChange={(e) => handleUpdateTab('title', e.target.value)}
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label htmlFor="tabContentInput">Tab Content (HTML allowed)</label>
                            <textarea
                                id="tabContentInput"
                                className={styles.textareaField}
                                value={activeTab.content}
                                onChange={(e) => handleUpdateTab('content', e.target.value)}
                                rows={10}
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className={styles.outputSection}>
                <button onClick={handleGenerateCode} className={styles.outputButton}>
                    Output
                </button>
                {generatedCode && (
                    <div className={styles.codeContainer}>
                        <pre>
                            <code>{generatedCode}</code>
                        </pre>
                        <button onClick={handleCopyCode} className={styles.copyButton}>
                            {copyButtonText}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TabGenerator;