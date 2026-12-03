import { useEffect, useState } from "react";
import Breadcrumbs from "../../../shared/components/Breadcrumbs";
import CrudActions from "../../../shared/components/CrudActions";
import Footer from "../../../shared/components/Footer";
import Menu from "../../../shared/components/Menu";
import NewButton from "../../../shared/components/NewButton";
import FilterButton from "../../../shared/components/FilterButton";
import { formatarData } from "../../../shared/util/dateUtils";
import { toast } from "react-toastify";
import { buscarPorId, listar, remover } from "../../../shared/services/crudService";
import { filtrar, MAPPING_CONTROLLER_CLIENTE } from "../service/clienteService";
import { useNavigate } from "react-router-dom";

export default function ClientePage() {

    const [lista, setLista] = useState([]);
    const navigate = useNavigate();
    const [cliente, setCliente] = useState({
        id: null,
        nome: "",
        cpf: "",
        foneCelular: "",
        foneFixo: "",
        dataNascimento: ""
    });

    const [menuFiltro, setMenuFiltro] = useState();
    const [nome, setNome] = useState();
    const [cpf, setCpf] = useState();

   useEffect(() => {
       carregar();
   }, []);
    
    function editar(id) {
        navigate(`/cliente-form/${id}`);
    }

   async function carregar() {
       const data = await listar(MAPPING_CONTROLLER_CLIENTE);
       setLista(data);
   }

    function handleMenuFiltro() {

        if (menuFiltro === true) {
            setMenuFiltro(false);
        } else {
            setMenuFiltro(true);
        }
    }

    function handleChangeNome(value) {

        filtrarClientes(value, cpf);
    }

    function handleChangeCpf(value) {

        filtrarClientes(nome, value);
    }

    async function filtrarClientes(nomeParam, cpfParam) {

        let formData = new FormData();

        if (nomeParam !== undefined) {
            setNome(nomeParam)
            formData.append('nome', nomeParam);
        }

        if (cpfParam !== undefined) {
            setCpf(cpfParam)
            formData.append('cpf', cpfParam);
        }

        const data = await filtrar(formData);
        setLista(data);
    }

    async function confirmarRemover(id) {
        if (!confirm("Deseja realmente excluir este cliente?")) {
            return;
        }

        try {
            await remover(MAPPING_CONTROLLER_CLIENTE, id);
            await carregar();
            toast.success("Cliente removido com sucesso!");

        } catch (erro) {

            console.error(erro);
            toast.error("Erro ao tentar remover o cliente.");
        }
    }

    async function detalhar(id) {
        try {
        
            const data = await buscarPorId(
                MAPPING_CONTROLLER_CLIENTE,
                id
            );

            setCliente({
                id: data.id,
                nome: data.nome ?? "",
                cpf: data.cpf ?? "",
                foneCelular: data.foneCelular ?? "",
                foneFixo: data.foneFixo ?? "",
                dataNascimento: data.dataNascimento ?? ""
            });

            document.getElementById('modal-detalhar').showModal()

        } catch (erro) {
            toast.error("Erro ao carregar cliente.");
        }
    }

   return (
       <div>
           <Menu />
           <Breadcrumbs items={[
               { label: "Cliente" },
               { label: "Listar" }
           ]} />

           <div style={{ marginTop: '40px', marginLeft: '10%', marginRight: '10%' }}>
<div className="overflow-x-auto shadow-sm">
                   <div className="flex items-center justify-between mb-6" style={{marginTop: '20px', marginLeft: '10px', marginRight: '10px'}}>
                       <h1 className="text-3xl font-bold text-gray-800">
                           Clientes
                       </h1>
                       <div className="flex items-center gap-2">
                           <FilterButton onClick={() => handleMenuFiltro()} />
                           <NewButton destino="/cliente-form" />
                       </div>
                   </div>

                   { menuFiltro ?

                       <div className="overflow-x-auto" style={{padding: '30px'}}>

                           <div className="flex w-full" >
                               <div className="card rounded-box grid grow p-8" style={{padding: '10px'}}>

                                   <fieldset className="fieldset w-full">
                                       <label className="fieldset-legend" htmlFor="nome">Nome</label>
                                       <input
                                           type="text"
                                           id="nome"
                                           className="input input-bordered w-full"
                                           value={nome}
                                           onChange={e => handleChangeNome(e.target.value)}
                                       />
                                   </fieldset>

                               </div>
                               <div className="card rounded-box grid grow p-8" style={{padding: '10px'}}>

                                   <fieldset className="fieldset w-full">
                                       <label className="fieldset-legend" htmlFor="cpf">CPF</label>
                                       <input
                                           type="text"
                                           id="cpf"
                                           className="input input-bordered w-full"
                                           value={cpf}
                                           onChange={e => handleChangeCpf(e.target.value)}
                                       />
                                   </fieldset>

                               </div>
                           </div>

                       </div>

                   :""}
                   <div className="divider divider-info" />
                   <div className="overflow-x-auto" style={{marginTop: '30px'}}>
                       <table className="table table-zebra">
                           <thead>
                               <tr style={{textAlign: 'center'}}>
                                   <th>Nome</th>
                                   <th>CPF</th>
                                   <th>Data de Nascimento</th>
                                   <th>Ações</th>
                               </tr>
                           </thead>
                           <tbody>
                               {lista.map(cliente => (
                                   <tr key={cliente.id}>
                                       <td style={{width: '50%'}}>{cliente.nome}</td>
                                       <td style={{textAlign: 'center'}}>{cliente.cpf}</td>
                                       <td style={{textAlign: 'center'}}>{formatarData(cliente.dataNascimento)}</td>
                                       <td style={{textAlign: 'center'}}>
                                           <CrudActions
                                               onDetail={() => detalhar(cliente.id)}
                                               onEdit={() => editar(cliente.id)}
                                               onDelete={() => confirmarRemover(cliente.id)}
                                           />
                                       </td>
                                   </tr>
                               ))}
                           </tbody>
                       </table>
                   </div>
               </div>
           </div>
           <dialog id="modal-detalhar" className="modal">
                <div className="modal-box">   
                    <h3 className="font-bold text-lg">Dados do Cliente</h3>
                    <div className="divider" />
                    <p className="py-4"> 
                        <strong>Nome:</strong> {cliente.nome}
                    </p>
                    <p className="py-4">
                        <strong>CPF:</strong> {cliente.cpf}
                    </p>
                    <p className="py-4">
                        <strong>Data de Nascimento:</strong> {cliente.dataNascimento}
                    </p>
                    <p className="py-4">
                        <strong>Fone Fixo:</strong> {cliente.foneFixo}
                    </p>
                    <p className="py-4">
                        <strong>Fone Celular:</strong> {cliente.foneCelular}
                    </p>
                    <div className="modal-action">
                        <form method="dialog">
                            {/* if there is a button in form, it will close the modal */}
                            <button className="btn">Fechar</button>
                        </form>
                    </div>
                </div>
            </dialog>
           <Footer />
       </div>
   );
}
