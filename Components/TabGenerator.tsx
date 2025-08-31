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

    // Load tabs from localStorage on mount.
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

    // Save tabs to localStorage whenever they change.
    useEffect(() => {
        localStorage.setItem('tabGeneratorTabs', JSON.stringify(tabs));
    }, [tabs]);

    const handleAddTab = () => {
        // Check the maximum number of tabs.
        if (tabs.length >= 15) {
            alert('Maximum of 15 tabs allowed');
            return;
        }
        
        // Find the next available step number (filling gaps).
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

    // Function to remove a tab.
    const handleRemoveTab = (idToRemove: number) => {
        if (tabs.length <= 1) return;
        const updatedTabs = tabs.filter(tab => tab.id !== idToRemove);
        setTabs(updatedTabs);
        if (activeTabId === idToRemove) {
            setActiveTabId(updatedTabs[0]?.id || 0);
        } // Reset active tab if it was removed.
    };

    // Function to update a tab's title or content.
    const handleUpdateTab = (field: 'title' | 'content', value: string) => {
        setTabs(tabs.map(tab =>
            tab.id === activeTabId ? {...tab, [field]: value } : tab
        ));
    };
    
    // Function to generate the HTML code for the tabs.
    const handleGenerateCode = () => {
        const createTabId = (title: string): string => title.replace(/\s+/g, '');

        const tabLinks = tabs.map((tab, index) => 
            `<li style="margin-bottom: -1px;">
            <a style="color: #0d6efd; text-decoration: none; border: 1px solid transparent; border-top-left-radius: 0.375rem; border-top-right-radius: 0.375rem; padding: 0.5rem 1rem;" 
               href="#"
               onclick="openTab(event, '${createTabId(escapeHtml(tab.title))}')">
                ${escapeHtml(tab.title)}
            </a>
        </li>`
        ).join('\n');

        const tabContents = tabs.map((tab, index) => 
            `<div id="${createTabId(escapeHtml(tab.title))}" class="tabcontent" style="display: ${index === 0 ? 'block' : 'none'}; padding: 1rem; border: 1px solid #dee2e6; border-top: none;">
            <h3>${escapeHtml(tab.title)}</h3>
            <p>${escapeHtml(tab.content).replace(/\n/g, '<br />')}</p>
        </div>`
        ).join('\n');

        const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
<title>Generated Navigation Tabs</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="font-family: Arial, sans-serif; padding: 1.5rem;">

<h2>Navigation Tabs</h2>

<ul style="display: flex; flex-wrap: wrap; list-style: none; padding-left: 0; margin-bottom: 0; border-bottom: 1px solid #dee2e6;">
  ${tabLinks}
</ul>

${tabContents}

<script>
function openTab(evt, tabName) {
    var i, tabcontent, tablinks;
    
    // Hide all tab content
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }
    
    // Reset all tab links
    tablinks = document.querySelectorAll("ul li a");
    for (i = 0; i < tablinks.length; i++) {
        tablinks[i].style.borderColor = "transparent";
        tablinks[i].style.borderBottomColor = "transparent";
        tablinks[i].style.backgroundColor = "transparent";
        tablinks[i].style.color = "#0d6efd";
    }
    
    // Show the selected tab and style the link
    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.style.backgroundColor = "#fff";
    evt.currentTarget.style.borderColor = "#dee2e6 #dee2e6 #fff";
    evt.currentTarget.style.color = "#495057";
}

// Click the first tab by default
document.addEventListener("DOMContentLoaded", function() {
    document.querySelector("ul li a").click();
});
</script>
   
</body>
</html> 
    `;
        setGeneratedCode(htmlTemplate.trim());
    };

    // Function to copy the generated code to clipboard.
    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(generatedCode);
            setCopyButtonText('Copied!');
        } catch (err) {
            setCopyButtonText('Failed to copy');
        }
        setTimeout(() => setCopyButtonText('Copy Code'), 2000);
    };

    // Security Function to prevent XSS attacks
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