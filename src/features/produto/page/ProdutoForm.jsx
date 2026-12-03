import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import BackButton from "../../../shared/components/BackButton";
import Breadcrumbs from "../../../shared/components/Breadcrumbs";
import Footer from "../../../shared/components/Footer";
import Menu from "../../../shared/components/Menu";
import SaveButton from "../../../shared/components/SaveButton";
import { atualizar, buscarPorId, cadastrar, listar } from "../../../shared/services/crudService";
import { MAPPING_CONTROLLER_CATEGORIA_PRODUTO } from "../../categoriaproduto/service/categoriaProdutoService";
import { MAPPING_CONTROLLER_PRODUTO, saveImage } from "../service/produtoService";

export default function ProdutoForm() {

    const { idProduto } = useParams();
    const [listaCategoria, setListaCategoria] = useState([]);
    const [imagem, setImagem] = useState(null);
    const [preview, setPreview] = useState(null);
    const [produto, setProduto] = useState({
        id: null,
        idCategoria: "",
        codigo: "",
        titulo: "",
        descricao: "",
        valorUnitario: "",
        tempoEntregaMinimo: "",
        tempoEntregaMaximo: "",
        imagem: ""
    });

    useEffect(() => {
        carregarCategorias();

        if (idProduto) {
            carregarProduto();
        }
    }, [idProduto]);

    async function carregarCategorias() {
        try {
            const data = await listar(MAPPING_CONTROLLER_CATEGORIA_PRODUTO);
            setListaCategoria(data);
        } catch (erro) {
            console.log(erro);
            toast.error("Erro ao carregar as categorias de produto.");
        }
    }

    async function salvar() {

        try {

            if (idProduto) {
                await atualizar(MAPPING_CONTROLLER_PRODUTO, produto);
                toast.success("Produto alterado com sucesso!");

                if (imagem) {
                    atualizaImagem(idProduto);
                }

            } else {
                const produtoCadastrado = await cadastrar(MAPPING_CONTROLLER_PRODUTO, produto);
                toast.success("Produto cadastrado com sucesso!");

                atualizaImagem(produtoCadastrado.id);
            }
        } catch (erro) {
            toast.error("Erro ao salvar o produto.");
        }
    }

    async function carregarProduto() {

        try {
            const data = await buscarPorId(
                MAPPING_CONTROLLER_PRODUTO,
                idProduto
            );

            setProduto({
                id: data.id,
                idCategoria: data.categoria.id ?? "",
                codigo: data.codigo ?? "",
                titulo: data.titulo ?? "",
                descricao: data.descricao ?? "",
                valorUnitario: data.valorUnitario ?? "",
                tempoEntregaMinimo: data.tempoEntregaMinimo ?? "",
                tempoEntregaMaximo: data.tempoEntregaMaximo ?? "",
                imagem: data.imagem ?? ""
            });
        } catch (erro) {
            console.log(erro)
            toast.error("Erro ao carregar o produto.");
        }
    }

    const handleImagemChange = (event) => {

        const file = event.target.files[0];
        setImagem(file);

        // Gera uma URL para visualização da imagem
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
        }
    };

    async function atualizaImagem(idProduto) {

        try {
            let formData = new FormData();
            formData.append('imagem', imagem);

            await saveImage(idProduto, formData);
            toast.success("Imagem cadastrada com sucesso!");

        } catch (erro) {

            console.log(erro)
            toast.error("Erro ao tentar salvar a imagem o produto.");
        }
    }

    return (
        <div>
            <Menu />

            <Breadcrumbs items={[
                { label: "Produto" },
                { label: idProduto ? "Alterar" : "Cadastrar" }
            ]} />

            <div
                style={{
                    marginTop: "40px",
                    marginLeft: "10%",
                    marginRight: "10%"
                }}
            >

                <div className="overflow-x-auto shadow-sm">

                    <div
                        className="flex items-center justify-between mb-6"
                        style={{
                            marginTop: "20px",
                            marginLeft: "10px",
                            marginRight: "10px"
                        }}
                    >
                        <h1 className="text-3xl font-bold text-gray-800">
                            {idProduto ? "Alterar Produto" : "Novo Produto"}
                        </h1>
                    </div>

                    <div className="divider divider-info" />

                    <div
                        className="overflow-x-auto"
                        style={{ padding: "30px" }}
                    >
                        <form>

                            {/* CATEGORIA */}
                            <div className="flex w-full">
                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <legend className="fieldset-legend">Categoria</legend>
                                        <select
                                            className="select w-full"
                                            value={produto.idCategoria}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    idCategoria: e.target.value
                                                })
                                            }
                                        >
                                            <option value="">Selecione ...</option>
                                            {listaCategoria.map((categoria) => (
                                                <option key={categoria.id} value={categoria.id}>
                                                    {categoria.descricao}
                                                </option>
                                            ))}
                                        </select>
                                    </fieldset>
                                </div>
                            </div>

                            {/* CÓDIGO + TÍTULO */}
                            <div className="flex w-full">

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <label
                                            className="fieldset-legend"
                                            htmlFor="codigo"
                                        >
                                            Código
                                        </label>

                                        <input
                                            type="text"
                                            id="codigo"
                                            className="input input-bordered w-full"
                                            value={produto.codigo}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    codigo: e.target.value
                                                })
                                            }
                                        />
                                    </fieldset>
                                </div>

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <label
                                            className="fieldset-legend"
                                            htmlFor="titulo"
                                        >
                                            Título
                                        </label>

                                        <input
                                            type="text"
                                            id="titulo"
                                            className="input input-bordered w-full"
                                            value={produto.titulo}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    titulo: e.target.value
                                                })
                                            }
                                        />
                                    </fieldset>
                                </div>

                            </div>

                            {/* DESCRIÇÃO */}
                            <div className="flex w-full">

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <label
                                            className="fieldset-legend"
                                            htmlFor="descricao"
                                        >
                                            Descrição
                                        </label>

                                        <textarea
                                            id="descricao"
                                            className="textarea textarea-bordered w-full"
                                            value={produto.descricao}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    descricao: e.target.value
                                                })
                                            }
                                        />
                                    </fieldset>
                                </div>

                            </div>

                            {/* VALOR + TEMPO MÍNIMO + TEMPO MÁXIMO */}
                            <div className="flex w-full">

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <label
                                            className="fieldset-legend"
                                            htmlFor="valorUnitario"
                                        >
                                            Valor Unitário
                                        </label>

                                        <input
                                            type="number"
                                            id="valorUnitario"
                                            className="input input-bordered w-full"
                                            step="0.01"
                                            min="0"
                                            value={produto.valorUnitario}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    valorUnitario:
                                                        Number(e.target.value)
                                                })
                                            }
                                        />
                                    </fieldset>
                                </div>

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <label
                                            className="fieldset-legend"
                                            htmlFor="tempoEntregaMinimo"
                                        >
                                            Tempo de Entrega Mínimo (min)
                                        </label>

                                        <input
                                            type="number"
                                            id="tempoEntregaMinimo"
                                            className="input input-bordered w-full"
                                            min="0"
                                            value={produto.tempoEntregaMinimo}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    tempoEntregaMinimo:
                                                        Number(e.target.value)
                                                })
                                            }
                                        />
                                    </fieldset>
                                </div>

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <fieldset className="fieldset w-full">
                                        <label
                                            className="fieldset-legend"
                                            htmlFor="tempoEntregaMaximo"
                                        >
                                            Tempo de Entrega Máximo (min)
                                        </label>

                                        <input
                                            type="number"
                                            id="tempoEntregaMaximo"
                                            className="input input-bordered w-full"
                                            min="0"
                                            value={produto.tempoEntregaMaximo}
                                            onChange={(e) =>
                                                setProduto({
                                                    ...produto,
                                                    tempoEntregaMaximo:
                                                        Number(e.target.value)
                                                })
                                            }
                                        />
                                    </fieldset>
                                </div>

                            </div>

                            <div className="card rounded-box grid grow p-8" style={{ padding: '10px' }}>

    <fieldset className="fieldset w-full">

        <label className="fieldset-legend" htmlFor="imagem">
            Imagem do Produto
        </label>

        <input
            type="file"
            id="imagem"
            accept="image/*"
            onChange={handleImagemChange}
            className="file-input file-input-bordered w-full"
        />

    </fieldset>

    {/* Visualização da imagem selecionada */}
    {preview && (

        <div className="mt-4">

            <p className="text-sm font-semibold text-gray-600 mb-2">
                Pré-visualização da imagem:
            </p>

            <img
                src={preview}
                alt="Pré-visualização do produto"
                className="w-40 h-40 object-contain border border-gray-300 rounded-lg p-2"
            />

        </div>

    )}
{/* Visualização da imagem já cadastrada */}
    {!preview && produto.imagem && (

        <div className="mt-4">

            <p className="text-sm font-semibold text-gray-600 mb-2">
                Imagem cadastrada:
            </p>

            <img
                src={`/imagens_cadastradas/${produto.imagem}`}
                alt="Imagem do produto"
                className="w-40 h-40 object-contain border border-gray-300 rounded-lg p-2"
            />

        </div>

    )}

</div>


                            {/* BOTÕES */}
                            <div className="flex w-full">

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <div
                                        style={{
                                            marginTop: "50px",
                                            textAlign: "left"
                                        }}
                                    >
                                        <BackButton destino="/produto" />
                                    </div>
                                </div>

                                <div
                                    className="card rounded-box grid grow p-8"
                                    style={{ padding: "30px" }}
                                >
                                    <div
                                        style={{
                                            marginTop: "50px",
                                            textAlign: "right"
                                        }}
                                    >
                                        <SaveButton save={() => salvar()} />
                                    </div>
                                </div>

                            </div>

                        </form>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
