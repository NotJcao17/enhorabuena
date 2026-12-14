import { MessageCircle } from "lucide-react";

type Props = {
  maru: string;
  mosco: string;
  message: string;
  order?: boolean;
};

export function WhatsAppLinks({ maru, mosco, message, order }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {Object.entries({ Maru: maru, Mosco: mosco }).map(([name, phone]) => (
        <a key={name} href={`https://wa.me/${phone}?text=${message}`} target="_blank" rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#087754] px-2 text-center font-bold text-white hover:bg-[#056245]">
          <MessageCircle size={20} />
          {order ? "Enviar pedido a" : "Preguntar a"} {name}
        </a>
      ))}
    </div>
  );
}
