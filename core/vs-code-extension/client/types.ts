// ============================================================================
// File Name: types.ts
// Purpose: Type definitions and RPC data contracts for Rust engine IPC.
// ============================================================================

/**
 * Scan statistics returned from recursive directory synchronization.
 */
export interface ScanStats {
    updated: number;
    unchanged: number;
    deleted: number;
    total: number;
}

/**
 * BM25 and fuzzy search result item from Tantivy search index.
 */
export interface SearchResult {
    document_id: string;
    relative_path: string;
    absolute_path: string;
    document_title: string;
    block_id: string | null;
    block_type: string | null;
    heading: string | null;
    snippet: string;
    line_number: number;
    score: number;
    match_source: string;
}

/**
 * Parsed document block structure for rich media and cursor yank operations.
 */
export interface DocumentBlock {
    id: string;
    document_id: string;
    block_type: 'heading' | 'paragraph' | 'code' | 'math' | 'html_details' | 'table' | 'list';
    heading_level: number;
    heading_text: string | null;
    anchor_slug: string | null;
    content_text: string;
    raw_markup: string | null;
    line_start: number;
    line_end: number;
    sort_order: number;
    language: string | null;
}

/**
 * JSON-RPC response envelope received from native daemon process.
 */
export interface EngineResponse<T> {
    id: number;
    success: boolean;
    data?: T;
    error?: string;
}
