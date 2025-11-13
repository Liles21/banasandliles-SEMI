<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>School System</title>
    <link href="{{ mix('css/app.css') }}" rel="stylesheet">
    <style>
        /* Students modal and header fallbacks to overcome cached assets */
        .student-modal{width:720px!important;max-width:92vw!important;border-radius:16px!important;box-shadow:0 20px 48px rgba(2,6,23,0.28)!important}
        .btn-add-student{background:linear-gradient(135deg,#4f46e5 0%, #6366f1 50%, #3b82f6 100%)!important;color:#fff!important;border:none!important;border-radius:12px!important;padding:10px 16px!important;box-shadow:0 10px 24px rgba(59,130,246,0.35)!important}
        .btn-add-student:hover{filter:brightness(1.04)!important;box-shadow:0 12px 28px rgba(59,130,246,0.42)!important}
    .filter-select{position:relative;display:inline-block;width:220px}
    .filter-select select.form-select{appearance:none;-webkit-appearance:none;-moz-appearance:none;height:52px;border-radius:10px;padding-left:44px;padding-right:36px;background:#fff;border:1px solid rgba(0,0,0,0.06);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .filter-select .fs-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);width:18px;height:18px;opacity:.7;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='22 3 2 3 10 12 10 19 14 21 14 12 22 3'/></svg>") no-repeat center/contain}
        .filter-select .fs-caret{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:16px;height:16px;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>") no-repeat center/contain;opacity:.7}
        /* Faculty modal fallback (size/shape) */
        .faculty-modal-overlay{position:fixed!important;inset:0!important;background:rgba(15,23,36,0.55)!important;display:flex!important;align-items:center!important;justify-content:center!important;z-index:1050!important;padding:2rem!important}
        .faculty-modal{width:720px!important;max-width:92vw!important;border-radius:16px!important;box-shadow:0 20px 48px rgba(2,6,23,0.28)!important;background:#fff!important;overflow:hidden!important}
    .faculty-modal-header{padding:18px 22px!important;border-bottom:1px solid #eef2f6!important;display:flex!important;align-items:center!important;justify-content:space-between!important}
    .faculty-modal-body{padding:18px 22px!important;max-height:60vh!important;overflow-y:auto!important;scrollbar-width:thin;scrollbar-color:#1f2937 transparent}
    .faculty-modal-body::-webkit-scrollbar{width:14px}
    .faculty-modal-body::-webkit-scrollbar-track{background:transparent}
    .faculty-modal-body::-webkit-scrollbar-thumb{background:#1f2937;border-radius:8px;border:4px solid rgba(0,0,0,0)}
        .faculty-modal-footer{padding:14px 22px!important;border-top:1px solid #eef2f6!important;display:flex!important;justify-content:flex-end!important;gap:8px!important}
        /* Faculty card/header fallbacks for outline action group and padding parity */
        .faculty-card{padding:18px!important;box-shadow:0 14px 40px rgba(16,24,40,0.06)!important}
    .action-group{background:#fff!important;border:1px solid rgba(0,0,0,0.08)!important;border-radius:12px!important;padding:6px 10px!important;box-shadow:0 4px 14px rgba(0,0,0,0.04)!important}
    /* Remove violet left accent line on faculty cards */
    .left-accent:before{content:none!important;display:none!important}
    .btn-ico{display:inline-block!important;width:16px!important;height:16px!important;margin-right:6px!important;vertical-align:middle!important;background-repeat:no-repeat!important;background-position:center!important;background-size:contain!important}
    .btn-ico.edit{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%237c3aed' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 20h9'%3E%3C/path%3E%3Cpath d='M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z'%3E%3C/path%3E%3C/svg%3E")}
    .btn-ico.trash{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ef4444' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='3 6 5 6 21 6'%3E%3C/polyline%3E%3Cpath d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'%3E%3C/path%3E%3Cline x1='10' y1='11' x2='10' y2='17'%3E%3C/line%3E%3Cline x1='14' y1='11' x2='14' y2='17'%3E%3C/line%3E%3C/svg%3E")}
    /* Faculty details row background/border fallback */
    .faculty-page .details-row{background:#f8fafc!important;border:1px solid rgba(0,0,0,0.06)!important;border-radius:12px!important}
    .faculty-page .details-row .col:not(:last-child){border-right:1px solid rgba(0,0,0,0.06)!important}
    /* Student details row fallback to match faculty */
    .student-card .details-row{background:#f8fafc!important;border:1px solid rgba(0,0,0,0.06)!important;border-radius:12px!important}
    .student-card .details-row .col:not(:last-child){border-right:1px solid rgba(0,0,0,0.06)!important}
    /* Generic status pill fallback */
    .status-pill{display:inline-block!important;padding:6px 10px!important;background:#ecfdf5!important;color:#065f46!important;border-radius:999px!important;font-weight:600!important}
    /* Student card size/shadow fallbacks to match faculty card box */
    .student-card{padding:18px!important;box-shadow:0 14px 40px rgba(16,24,40,0.06)!important;border-radius:12px!important;background:#fff!important}
    /* Ensure student avatar image box matches faculty (64x64) */
    .student-avatar,.student-avatar-img{width:64px!important;height:64px!important;border-radius:50%!important}
    .student-avatar-img{object-fit:cover!important;border:4px solid rgba(59,130,246,0.15)!important}
    </style>
</head>
<body>
<div id="app"></div>
<script src="{{ mix('js/app.js') }}?v=ui-20251113"></script>
</body>
</html>