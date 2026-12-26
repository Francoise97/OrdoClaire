<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>OrdoClaire — {{ $prescription->reference_code }}</title>
    <style>
        * { box-sizing: border-box; font-family: DejaVu Sans, sans-serif; }
        body { margin: 0; padding: 24px; color: #1E293B; font-size: 12px; }
        .header {
            border-bottom: 3px solid #0B4F8A;
            padding-bottom: 12px;
            margin-bottom: 18px;
        }
        .header-table { width: 100%; border-collapse: collapse; }
        .brand { font-size: 22px; font-weight: bold; color: #0B4F8A; }
        .tagline { font-size: 10px; color: #1EA853; font-weight: bold; margin-top: 2px; }
        .facility-info { text-align: right; font-size: 11px; color: #334155; }
        .meta-box {
            background: #F1F5F9;
            border: 1px solid #CBD5E1;
            border-radius: 6px;
            padding: 10px 14px;
            margin-bottom: 16px;
        }
        .meta-table { width: 100%; border-collapse: collapse; }
        .meta-label { color: #64748B; font-size: 10px; text-transform: uppercase; }
        .meta-val { font-size: 13px; font-weight: bold; color: #0F172A; }
        .item-card {
            border: 1px solid #CBD5E1;
            border-left: 6px solid #0B4F8A;
            border-radius: 6px;
            padding: 12px;
            margin-bottom: 12px;
            page-break-inside: avoid;
        }
        .med-name { font-size: 15px; font-weight: bold; color: #0B4F8A; }
        .med-dose { font-size: 12px; color: #0F172A; margin-top: 2px; font-weight: bold; }
        .slots-table { width: 100%; margin-top: 10px; border-collapse: collapse; }
        .slot-cell {
            width: 25%;
            text-align: center;
            padding: 8px 4px;
            border: 1px solid #E2E8F0;
            border-radius: 4px;
            background: #F8FAFC;
        }
        .slot-active { background: #ECFDF5; border-color: #1EA853; color: #14532D; font-weight: bold; }
        .slot-inactive { color: #94A3B8; }
        .qr-section {
            margin-top: 20px;
            border: 2px dashed #0B4F8A;
            border-radius: 8px;
            padding: 14px;
            text-align: center;
            background: #F8FAFC;
        }
        .qr-section img { width: 150px; height: 150px; }
        .url-text { font-size: 9px; color: #475569; word-break: break-all; margin-top: 6px; }
        .warning {
            margin-top: 18px;
            padding: 8px 12px;
            background: #FEF9C3;
            border: 1px solid #FACC15;
            font-size: 10px;
            color: #713F12;
        }
        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 10px;
            font-weight: bold;
            background: #DCFCE7;
            color: #166534;
        }
        .badge-cancelled { background: #FEE2E2; color: #991B1B; }
        .qty-dots { margin-top: 4px; font-size: 11px; color: #334155; }
    </style>
</head>
<body>
    <div class="header">
        <table class="header-table">
            <tr>
                <td>
                    @if (file_exists(public_path('images/logo-v1.png')))
                        <img src="{{ public_path('images/logo-v1.png') }}" alt="OrdoClaire" style="height: 60px; width: auto;">
                        <div class="tagline">Une prise juste, un traitement bien suivi</div>
                    @else
                        <div class="brand">OrdoClaire</div>
                        <div class="tagline">Une prise juste, un traitement bien suivi</div>
                    @endif
                </td>
                <td class="facility-info">
                    <strong>{{ $prescription->facility?->name }}</strong><br>
                    {{ $prescription->facility?->address }}<br>
                    Praticien : {{ $prescription->user?->name }}
                </td>
            </tr>
        </table>
    </div>

    <div class="meta-box">
        <table class="meta-table">
            <tr>
                <td>
                    <div class="meta-label">Ordonnance</div>
                    <div class="meta-val">{{ $prescription->reference_code }}</div>
                </td>
                <td>
                    <div class="meta-label">Patient (pseudonyme)</div>
                    <div class="meta-val">{{ $prescription->patient_alias }}</div>
                </td>
                <td>
                    <div class="meta-label">Langue vocale</div>
                    <div class="meta-val">
                        {{ ['fr' => 'Français', 'ee' => 'Éwé', 'kbp' => 'Kabyè'][$prescription->preferred_language] ?? 'Français' }}
                    </div>
                </td>
                <td style="text-align:right;">
                    <span class="badge {{ $prescription->isCancelled() ? 'badge-cancelled' : '' }}">
                        {{ $prescription->isCancelled() ? 'ANNULÉE' : 'ACTIVE' }}
                    </span>
                </td>
            </tr>
            <tr>
                <td colspan="2" style="padding-top:8px;">
                    <span class="meta-label">Début :</span> <strong>{{ $prescription->start_date->format('d/m/Y') }}</strong>
                </td>
                <td colspan="2" style="padding-top:8px; text-align:right;">
                    <span class="meta-label">Lien valide jusqu’au :</span>
                    <strong>{{ $prescription->expires_at->format('d/m/Y à H\hi') }}</strong>
                </td>
            </tr>
        </table>
    </div>

    @if ($prescription->isCancelled())
        <div class="warning" style="background:#FEE2E2; border-color:#EF4444; color:#991B1B;">
            <strong>ATTENTION :</strong> Cette ordonnance a été annulée par le professionnel de santé. Ne pas suivre ces consignes.
        </div>
    @else
        @foreach ($prescription->items as $item)
            <div class="item-card" style="border-left-color: {{ $item->medication->color_hex }};">
                <div class="med-name">{{ $item->medication->name }}</div>
                <div class="med-dose">
                    Dose : {{ rtrim(rtrim(number_format($item->dosage_quantity, 1, ',', ''), '0'), ',') }}
                    {{ $item->dosage_unit }}
                    · Durée : {{ $item->duration_days }} jour{{ $item->duration_days > 1 ? 's' : '' }}
                </div>
                <div class="qty-dots">
                    Pastille couleur boîte :
                    <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:{{ $item->medication->color_hex }};"></span>
                    @if ($item->medication->warnings)
                        — <em>{{ $item->medication->warnings }}</em>
                    @endif
                </div>

                <table class="slots-table">
                    <tr>
                        <td class="slot-cell {{ $item->morning ? 'slot-active' : 'slot-inactive' }}">
                            &#9728; MATIN<br>{{ $item->morning ? 'À PRENDRE' : '—' }}
                        </td>
                        <td class="slot-cell {{ $item->noon ? 'slot-active' : 'slot-inactive' }}">
                            &#9728;&#65039; MIDI<br>{{ $item->noon ? 'À PRENDRE' : '—' }}
                        </td>
                        <td class="slot-cell {{ $item->evening ? 'slot-active' : 'slot-inactive' }}">
                            &#9790; SOIR<br>{{ $item->evening ? 'À PRENDRE' : '—' }}
                        </td>
                        <td class="slot-cell slot-active" style="background:#EFF6FF; border-color:#3B82F6; color:#1E3A8A;">
                            REPAS<br>
                            @if ($item->meal_condition === 'before')
                                AVANT (à jeun)
                            @elseif ($item->meal_condition === 'with_after')
                                PENDANT / APRÈS
                            @else
                                INDIFFÉRENT
                            @endif
                        </td>
                    </tr>
                </table>
            </div>
        @endforeach

        <div class="qr-section">
            <div style="font-size:13px; font-weight:bold; color:#0B4F8A; margin-bottom:8px;">
                Scannez ce QR Code avec un smartphone pour écouter les consignes en français, éwé ou kabyè
            </div>
            <img src="{{ $qrDataUri }}" alt="QR Code OrdoClaire">
            <div class="url-text">{{ $prescription->patient_url }}</div>
            <div style="font-size:10px; color:#166534; margin-top:4px;">
                Aucun compte ni mot de passe requis · Expire le {{ $prescription->expires_at->format('d/m/Y') }}
            </div>
        </div>
    @endif

    <div class="warning">
        <strong>Avertissement :</strong> OrdoClaire est un outil d’aide à l’observance fondé uniquement sur la saisie du professionnel de santé. Il ne pose aucun diagnostic et ne remplace pas un avis médical.
        <br>Conformité : aucune identité civile complète n’est stockée sur ce lien (jeton UUID v4).
    </div>
</body>
</html>
