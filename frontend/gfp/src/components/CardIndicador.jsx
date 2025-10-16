const CardIndicador = ({ titulo, valor, icone,cor }) => {
    return (
      <div className="bg-white shadow-md rounded-lg p-6 border-l-4 " style={{ borderColor: cor }}>
        <div className="flex items-center justify-between">
            
            <div>
                <p className="text-gray-600 text-sm font-medium mb-1">{titulo}</p>
                <p className="text-2xl font-bold" style={{ color: cor }}>{valor}</p>
            </div>
            <div className="p-3 rounded-full bg-gray-200" style={{ color: cor }}>
                {icone}
            </div>
        </div>
      
      </div>
    );
}
export default CardIndicador;