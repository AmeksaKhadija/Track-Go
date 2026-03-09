import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import type { Package } from "../types";

interface DeliveryProofData {
  pkg: Package;
  driverName: string;
  signatureBase64?: string;
  photoBase64?: string;
}

function generateHTML(data: DeliveryProofData): string {
  const { pkg, driverName, signatureBase64, photoBase64 } = data;
  const deliveryDate = pkg.deliveredAt
    ? new Date(pkg.deliveredAt).toLocaleString("fr-FR")
    : new Date().toLocaleString("fr-FR");
  const gpsCoords = pkg.deliveryLocation
    ? `${pkg.deliveryLocation.latitude.toFixed(6)}, ${pkg.deliveryLocation.longitude.toFixed(6)}`
    : "Non disponible";

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bon de Livraison - ${pkg.trackingNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1A1A2E; padding: 30px; font-size: 13px; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1E3A5F; padding-bottom: 15px; margin-bottom: 20px; }
    .logo { font-size: 28px; font-weight: 800; color: #1E3A5F; }
    .logo span { color: #FF6B35; }
    .doc-info { text-align: right; color: #6B7280; font-size: 11px; }
    .doc-title { text-align: center; font-size: 20px; font-weight: 700; color: #1E3A5F; margin: 20px 0; text-transform: uppercase; letter-spacing: 2px; }
    .section { margin-bottom: 18px; }
    .section-title { font-size: 14px; font-weight: 700; color: #1E3A5F; border-bottom: 1px solid #E5E7EB; padding-bottom: 5px; margin-bottom: 10px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .field { padding: 6px 0; }
    .field-label { font-size: 10px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px; }
    .field-value { font-size: 13px; font-weight: 600; margin-top: 2px; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; color: white; background: #2ECC71; }
    .proof-section { border: 2px solid #E5E7EB; border-radius: 8px; padding: 15px; margin-top: 15px; }
    .signature-box { border: 1px dashed #9CA3AF; border-radius: 8px; padding: 10px; text-align: center; min-height: 120px; }
    .signature-box img { max-height: 100px; max-width: 100%; }
    .photo-box img { max-height: 150px; max-width: 100%; border-radius: 6px; }
    .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #E5E7EB; text-align: center; color: #9CA3AF; font-size: 10px; }
    .stamp { border: 2px solid #2ECC71; color: #2ECC71; font-size: 18px; font-weight: 800; padding: 8px 20px; display: inline-block; transform: rotate(-5deg); border-radius: 6px; margin-top: 10px; text-transform: uppercase; }
    .gps-tag { background: #F0F9FF; padding: 6px 10px; border-radius: 4px; font-family: monospace; font-size: 11px; color: #1E3A5F; display: inline-block; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Track<span>&</span>Go</div>
    <div class="doc-info">
      <div><strong>BON DE LIVRAISON</strong></div>
      <div>N° ${pkg.trackingNumber}</div>
      <div>${deliveryDate}</div>
    </div>
  </div>

  <div class="doc-title">Récépissé de Livraison</div>

  <div class="section">
    <div class="section-title">Informations du Colis</div>
    <div class="grid">
      <div class="field">
        <div class="field-label">Numéro de suivi</div>
        <div class="field-value">${pkg.trackingNumber}</div>
      </div>
      <div class="field">
        <div class="field-label">Statut</div>
        <div class="field-value"><span class="status-badge">LIVRÉ</span></div>
      </div>
      <div class="field">
        <div class="field-label">Description</div>
        <div class="field-value">${pkg.description}</div>
      </div>
      <div class="field">
        <div class="field-label">Poids</div>
        <div class="field-value">${pkg.weight} kg</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Destinataire</div>
    <div class="grid">
      <div class="field">
        <div class="field-label">Nom</div>
        <div class="field-value">${pkg.recipientName}</div>
      </div>
      <div class="field">
        <div class="field-label">Téléphone</div>
        <div class="field-value">${pkg.recipientPhone}</div>
      </div>
      <div class="field" style="grid-column: span 2;">
        <div class="field-label">Adresse</div>
        <div class="field-value">${pkg.address}, ${pkg.postalCode} ${pkg.city}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Preuve de Livraison Géo-certifiée</div>
    <div class="grid">
      <div class="field">
        <div class="field-label">Date & Heure</div>
        <div class="field-value">${deliveryDate}</div>
      </div>
      <div class="field">
        <div class="field-label">Livreur</div>
        <div class="field-value">${driverName}</div>
      </div>
      <div class="field" style="grid-column: span 2;">
        <div class="field-label">Position GPS</div>
        <div class="gps-tag">${gpsCoords}</div>
      </div>
    </div>
  </div>

  <div class="proof-section">
    <div class="grid">
      <div>
        <div class="section-title">Signature du Destinataire</div>
        <div class="signature-box">
          ${signatureBase64
            ? `<img src="${signatureBase64}" alt="Signature" />`
            : "<p style='color:#9CA3AF; margin-top:30px;'>Signature non fournie</p>"
          }
        </div>
      </div>
      <div>
        <div class="section-title">Photo de Preuve</div>
        <div class="photo-box" style="text-align:center;">
          ${photoBase64
            ? `<img src="${photoBase64}" alt="Photo preuve" />`
            : "<p style='color:#9CA3AF; margin-top:30px;'>Photo non fournie</p>"
          }
        </div>
      </div>
    </div>
  </div>

  <div style="text-align:center; margin-top:20px;">
    <div class="stamp">Livré & Certifié</div>
  </div>

  <div class="footer">
    <p>Ce document a été généré automatiquement par Track&Go.</p>
    <p>Il constitue une preuve de livraison horodatée et géo-certifiée.</p>
    <p>Document généré le ${new Date().toLocaleString("fr-FR")} | Track&Go &copy; ${new Date().getFullYear()}</p>
  </div>
</body>
</html>`;
}

export const pdfService = {
  async generateDeliveryProof(data: DeliveryProofData): Promise<string> {
    const html = generateHTML(data);
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });
    return uri;
  },

  async shareDeliveryProof(data: DeliveryProofData): Promise<void> {
    const uri = await this.generateDeliveryProof(data);
    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Bon de livraison - ${data.pkg.trackingNumber}`,
        UTI: "com.adobe.pdf",
      });
    }
  },
};
