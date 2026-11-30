/** Gerador de BR Code (Pix estático) com CRC16-CCITT — para testes e para o provedor. */

function tlv(id: string, valor: string) {
  return id + String(valor.length).padStart(2, "0") + valor;
}

function crc16(payload: string) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function brCode(chave: string, nome: string, cidade: string, valor: number, txid: string) {
  const gui = tlv("00", "br.gov.bcb.pix") + tlv("01", chave);
  const payload =
    tlv("00", "01") +
    tlv("26", gui) +
    tlv("52", "0000") +
    tlv("53", "986") +
    tlv("54", valor.toFixed(2)) +
    tlv("58", "BR") +
    tlv("59", nome.slice(0, 25).toUpperCase()) +
    tlv("60", cidade.slice(0, 15).toUpperCase()) +
    tlv("62", tlv("05", txid.slice(0, 25))) +
    "6304";
  return payload + crc16(payload);
}
