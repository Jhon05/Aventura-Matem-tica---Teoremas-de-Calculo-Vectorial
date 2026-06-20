// Banco curado para tres mundos: Green/conservativos, Stokes y Gauss
(function(){
  window.TOPICS = [
    {id:'conservativos', label:'Campos conservativos', icon:'φ'},
    {id:'green', label:'Teorema de Green', icon:'G'},
    {id:'stokes', label:'Teorema de Stokes', icon:'St'},
    {id:'divergencia', label:'Teorema de la divergencia', icon:'Ga'}
  ];
  window.QUESTION_BANK = [
  {
    "id": "c1",
    "topic": "conservativos",
    "difficulty": "medio",
    "type": "choice",
    "title": "Campo conservativo en el plano",
    "statement": "Sea \\(\\vec F(x,y)=\\langle 2x,2y\\rangle\\). ¿Cuál afirmación es correcta?",
    "options": [
      "Es conservativo y un potencial es \\(f(x,y)=x^2+y^2\\).",
      "No es conservativo porque \\(P_y\\neq Q_x\\).",
      "Es conservativo pero no tiene potencial global.",
      "Su integral sobre toda curva cerrada es siempre \\(4\\pi\\)."
    ],
    "answer": 0,
    "hints": [
      "Compare \\(P_y\\) con \\(Q_x\\).",
      "Intente reconocer un gradiente conocido."
    ],
    "feedbackCorrect": "Como \\(P=2x\\) y \\(Q=2y\\), se tiene \\(P_y=0=Q_x\\), y en \\(\\mathbb R^2\\) el campo es conservativo. De hecho, \\(\\nabla(x^2+y^2)=\\langle 2x,2y\\rangle\\).",
    "feedbackWrong": "Se debe verificar \\(P_y=Q_x\\) y luego usar que el dominio es simplemente conexo. Aquí \\(P_y=0=Q_x\\), y un potencial es \\(f(x,y)=x^2+y^2\\).",
    "diagram": "field2d"
  },
  {
    "id": "c2",
    "topic": "conservativos",
    "difficulty": "medio",
    "type": "integer",
    "title": "Diferencia de potencial",
    "statement": "Para \\(\\vec F(x,y)=\\langle 2x,2y\\rangle\\), calcule \\(\\int_C \\vec F\\cdot d\\vec r\\) desde \\((0,0)\\) hasta \\((1,2)\\), sobre cualquier curva \\(C\\). Escriba la respuesta entera.",
    "options": [],
    "answer": 0,
    "answerValue": "5",
    "hints": [
      "Use el potencial \\(f(x,y)=x^2+y^2\\).",
      "En un campo conservativo, la integral depende solo de los extremos."
    ],
    "feedbackCorrect": "Como \\(f(x,y)=x^2+y^2\\), la integral es \\(f(1,2)-f(0,0)=1+4=5\\).",
    "feedbackWrong": "Al ser un campo conservativo, basta usar el potencial \\(f(x,y)=x^2+y^2\\). Entonces \\(\\int_C \\vec F\\cdot d\\vec r=f(1,2)-f(0,0)=5\\).",
    "diagram": "field2d"
  },
  {
    "id": "c3",
    "topic": "conservativos",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Construcción de un potencial",
    "statement": "Sea \\(\\vec F(x,y)=\\langle 2xy, x^2+3y^2\\rangle\\). ¿Cuál de las siguientes funciones es un potencial para \\(\\vec F\\)?",
    "options": [
      "\\(f(x,y)=x^2y+y^3\\)",
      "\\(f(x,y)=xy^2+y^3\\)",
      "\\(f(x,y)=x^2+y^3\\)",
      "\\(f(x,y)=x^2y+3y\\)"
    ],
    "answer": 0,
    "hints": [
      "Integre \\(P=2xy\\) respecto de \\(x\\).",
      "Luego ajuste la función de \\(y\\) con la segunda componente."
    ],
    "feedbackCorrect": "Integrando \\(P=2xy\\) respecto de \\(x\\), se obtiene \\(f(x,y)=x^2y+g(y)\\). Luego \\(f_y=x^2+g'(y)=x^2+3y^2\\), así que \\(g'(y)=3y^2\\) y \\(g(y)=y^3\\).",
    "feedbackWrong": "Primero se integra \\(P=2xy\\) respecto de \\(x\\): \\(f=x^2y+g(y)\\). Al derivar respecto de \\(y\\), debe salir \\(x^2+3y^2\\), de donde \\(g'(y)=3y^2\\). Por tanto, \\(f=x^2y+y^3\\).",
    "diagram": "field2d"
  },
  {
    "id": "c4",
    "topic": "conservativos",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Dominio y conservatividad",
    "statement": "Considere \\(\\vec F(x,y)=\\left\\langle -\\dfrac{y}{x^2+y^2},\\dfrac{x}{x^2+y^2}\\right\\rangle\\) en \\(\\mathbb R^2\\setminus\\{(0,0)\\}\\). ¿Cuál afirmación es correcta?",
    "options": [
      "Tiene rotacional nulo fuera del origen, pero no es gradiente global en \\(\\mathbb R^2\\setminus\\{0\\}\\).",
      "Es gradiente global porque \\(P_y=Q_x\\).",
      "No tiene rotacional nulo en ningún punto.",
      "Su integral sobre toda curva cerrada es siempre cero."
    ],
    "answer": 0,
    "hints": [
      "El dominio tiene un agujero.",
      "Piense en la circunferencia unitaria alrededor del origen."
    ],
    "feedbackCorrect": "En \\(\\mathbb R^2\\setminus\\{0\\}\\) se cumple \\(P_y=Q_x\\), pero el dominio no es simplemente conexo. De hecho, la integral sobre una curva que rodea el origen no es cero, así que no existe potencial global.",
    "feedbackWrong": "Aunque \\(P_y=Q_x\\) fuera del origen, el dominio \\(\\mathbb R^2\\setminus\\{0\\}\\) no es simplemente conexo. Por eso el campo no tiene potencial global y puede tener circulación no nula alrededor del origen.",
    "diagram": "curveCircle2d"
  },
  {
    "id": "g1",
    "topic": "green",
    "difficulty": "medio",
    "type": "integer",
    "title": "Circulación por Green en un disco",
    "statement": "Sea \\(\\vec F(x,y)=\\langle -y,x\\rangle\\) y sea \\(C:x^2+y^2=4\\) orientada positivamente. Calcule explícitamente \\(\\displaystyle \\oint_C \\vec F\\cdot d\\vec r\\) usando el teorema de Green. Si el resultado es \\(k\\pi\\), escriba únicamente el número \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "8",
    "hints": [
      "Puede parametrizar la circunferencia o aplicar Green.",
      "Aquí \\(Q_x-P_y=1-(-1)=2\\)."
    ],
    "feedbackCorrect": "Por Green, \\(\\oint_C P\\,dx+Q\\,dy=\\iint_D(Q_x-P_y)\\,dA\\). Como \\(Q_x-P_y=2\\) y el área del disco de radio \\(2\\) es \\(4\\pi\\), se obtiene \\(2\\cdot 4\\pi=8\\pi\\).",
    "feedbackWrong": "Aplicando Green: \\(Q_x-P_y=1-(-1)=2\\). El disco tiene área \\(4\\pi\\). Entonces \\(\\oint_C \\vec F\\cdot d\\vec r=\\iint_D 2\\,dA=2(4\\pi)=8\\pi\\), así que \\(k=8\\).",
    "diagram": "green"
  },
  {
    "id": "g2",
    "topic": "green",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Coeficiente por Green",
    "statement": "Sea \\(\\vec F(x,y)=\\langle -2y,3x\\rangle\\) y sea \\(C:x^2+y^2=9\\) orientada positivamente. Calcule explícitamente \\(\\displaystyle \\oint_C \\vec F\\cdot d\\vec r\\) usando el teorema de Green. Si el resultado es \\(k\\pi\\), escriba únicamente el número \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "45",
    "hints": [
      "Identifique \\(P=-2y\\) y \\(Q=3x\\).",
      "Calcule \\(Q_x-P_y=3-(-2)=5\\).",
      "Use que el área del disco \\(x^2+y^2\\le 9\\) es \\(9\\pi\\)."
    ],
    "feedbackCorrect": "Se tiene \\(Q_x=3\\) y \\(P_y=-2\\), así que \\(Q_x-P_y=5\\). El área del disco es \\(9\\pi\\). Por Green, la circulación vale \\(5\\cdot 9\\pi=45\\pi\\).",
    "feedbackWrong": "La clave es usar Green: \\(Q_x-P_y=3-(-2)=5\\). Como \\(D\\) es el disco de radio \\(3\\), \\(\\text{Area}(D)=9\\pi\\). Por tanto, \\(\\oint_C \\vec F\\cdot d\\vec r=45\\pi\\), y \\(k=45\\).",
    "diagram": "green"
  },
  {
    "id": "g3",
    "topic": "green",
    "difficulty": "medio",
    "type": "choice",
    "title": "Green en un rectángulo",
    "statement": "Sea \\(\\vec F(x,y)=\\langle x^2-y,x+4y\\rangle\\). Sea \\(C\\) el borde del rectángulo \\(0\\le x\\le2\\), \\(0\\le y\\le1\\), orientado positivamente. Calcule \\(\\displaystyle\\oint_C\\vec F\\cdot d\\vec r\\) mediante el teorema de Green y elija el valor correcto.",
    "options": [
      "\\(4\\)",
      "\\(2\\)",
      "\\(0\\)",
      "\\(8\\)"
    ],
    "answer": 0,
    "hints": [
      "Use Green sobre el rectángulo.",
      "Aquí \\(Q_x=1\\) y \\(P_y=-1\\)."
    ],
    "feedbackCorrect": "Por Green, la integral es \\(\\iint_D(Q_x-P_y)\\,dA=\\iint_D 2\\,dA\\). El área del rectángulo es \\(2\\), así que el valor es \\(4\\).",
    "feedbackWrong": "Calcule \\(Q_x-P_y=1-(-1)=2\\). Luego aplique Green sobre el rectángulo de área \\(2\\). Por tanto, la circulación es \\(2\\cdot 2=4\\).",
    "diagram": "rectangle2d"
  },
  {
    "id": "g4",
    "topic": "green",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Cero circulación por Green",
    "statement": "Sea \\(\\vec F(x,y)=\\langle y^2,2xy\\rangle\\) y sea \\(C\\) una curva cerrada, simple y positivamente orientada. ¿Cuál es el valor de \\(\\oint_C \\vec F\\cdot d\\vec r\\)?",
    "options": [
      "\\(0\\)",
      "Depende del área encerrada.",
      "\\(2\\pi\\)",
      "No puede determinarse sin parametrizar \\(C\\)."
    ],
    "answer": 0,
    "hints": [
      "Calcule \\(Q_x-P_y\\).",
      "Si el rotacional escalar es cero, Green da circulación nula."
    ],
    "feedbackCorrect": "Aquí \\(Q_x=2y\\) y \\(P_y=2y\\), de modo que \\(Q_x-P_y=0\\). Por Green, la integral sobre toda curva cerrada simple y positiva es cero.",
    "feedbackWrong": "Aunque no se parametrice la curva, Green sí permite resolverlo. Como \\(Q_x-P_y=2y-2y=0\\), se obtiene \\(\\oint_C \\vec F\\cdot d\\vec r=0\\).",
    "diagram": "field2d"
  },
  {
    "id": "g5",
    "topic": "green",
    "difficulty": "avanzado",
    "type": "statementsVF",
    "title": "Hipótesis y consecuencias de Green",
    "statement": "Clasifique cada afirmación sobre el teorema de Green. Debe escoger Verdadero o Falso en cada fila; no hay una secuencia fija para marcar.",
    "options": [],
    "answer": "por_filas",
    "hints": [
      "La tercera afirmación falla por decir “en un solo punto”.",
      "Green requiere una curva cerrada que borde una región."
    ],
    "feedbackCorrect": "Correcto: I y II son verdaderas; III y IV son falsas. En Green, \\(Q_x-P_y\\) debe controlarse en toda la región y la curva debe ser cerrada.",
    "feedbackWrong": "La clasificación correcta es I: Verdadero, II: Verdadero, III: Falso, IV: Falso. No basta que \\(Q_x-P_y\\) se anule en un punto, y Green no se aplica directamente a curvas abiertas.",
    "diagram": "disk2d",
    "statements": [
      {
        "text": "El teorema de Green relaciona una integral de línea sobre una curva cerrada con una integral doble sobre la región encerrada.",
        "correct": true
      },
      {
        "text": "La orientación positiva en el plano es antihoraria.",
        "correct": true
      },
      {
        "text": "Si \\(Q_x-P_y\\) se anula en un solo punto de la región, entonces la circulación siempre es cero.",
        "correct": false
      },
      {
        "text": "Green se puede aplicar directamente a una curva abierta sin cerrar una región.",
        "correct": false
      }
    ]
  },
  {
    "id": "g6",
    "topic": "green",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Curva cerrada en campo gradiente",
    "statement": "Sea \\(\\phi(x,y)=x^2y+y^3\\) y \\(\\vec F=\\nabla\\phi\\). Si \\(C\\) es una curva cerrada simple, ¿cuál es el valor de \\(\\oint_C \\vec F\\cdot d\\vec r\\)?",
    "options": [
      "\\(0\\)",
      "\\(2\\pi\\)",
      "Depende de la región encerrada.",
      "\\(6\\)"
    ],
    "answer": 0,
    "hints": [
      "Todo gradiente tiene circulación nula sobre curvas cerradas.",
      "También puede verse con Green, porque \\(P_y=Q_x\\)."
    ],
    "feedbackCorrect": "Como \\(\\vec F\\) es un gradiente, la integral de línea en una curva cerrada es cero. Equivalentemente, \\(P_y=Q_x\\) y Green da circulación nula.",
    "feedbackWrong": "Si \\(\\vec F=\\nabla\\phi\\), entonces la integral de línea depende solo de extremos. En una curva cerrada, el punto inicial coincide con el final, así que el valor es cero.",
    "diagram": "curveCircle2d"
  },
  {
    "id": "s1",
    "topic": "stokes",
    "difficulty": "medio",
    "type": "integer",
    "title": "Stokes sobre un disco horizontal",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle -y,x,z\\rangle\\). Sea \\(C\\) la circunferencia \\(x^2+y^2=4\\), \\(z=0\\), orientada antihorariamente vista desde arriba. Si \\(\\oint_C \\vec F\\cdot d\\vec r=k\\pi\\), escriba \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "8",
    "hints": [
      "Use Stokes con el disco horizontal de radio \\(2\\).",
      "Calcule \\(\\nabla\\times\\vec F\\)."
    ],
    "feedbackCorrect": "Se tiene \\(\\nabla\\times\\vec F=\\langle 0,0,2\\rangle\\). Sobre el disco horizontal con normal \\(\\hat k\\), \\((\\nabla\\times\\vec F)\\cdot \\hat n=2\\). El área es \\(4\\pi\\), así que la circulación vale \\(8\\pi\\).",
    "feedbackWrong": "Por Stokes, la circulación es \\(\\iint_S (\\nabla\\times\\vec F)\\cdot \\hat n\\,dS\\). Aquí \\(\\nabla\\times\\vec F=\\langle 0,0,2\\rangle\\), el área del disco es \\(4\\pi\\) y el valor total es \\(8\\pi\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s2",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Misma frontera, distinta superficie",
    "statement": "Para el mismo campo \\(\\vec F(x,y,z)=\\langle -y,x,z\\rangle\\) y la misma curva \\(C\\) del ejercicio anterior, si en lugar del disco se usa la semiesfera superior de radio \\(2\\) con la orientación compatible, el valor de \\(\\oint_C \\vec F\\cdot d\\vec r\\) es:",
    "options": [
      "\\(8\\pi\\)",
      "\\(4\\pi\\)",
      "\\(0\\)",
      "Depende de la superficie elegida."
    ],
    "answer": 0,
    "hints": [
      "Stokes depende de la frontera y la orientación, no de la superficie particular."
    ],
    "feedbackCorrect": "Por el teorema de Stokes, cualquier superficie suave con la misma frontera y orientación compatible da el mismo valor. Por tanto, la circulación sigue siendo \\(8\\pi\\).",
    "feedbackWrong": "La clave conceptual de Stokes es que el valor depende del borde y de la orientación compatible. Como la frontera no cambia, el valor sigue siendo \\(8\\pi\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s3",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Otro rotacional constante",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle z,x,y\\rangle\\). Sea \\(C\\) el borde del disco unitario en el plano \\(z=0\\), orientado positivamente visto desde arriba. Si \\(\\oint_C \\vec F\\cdot d\\vec r = k\\pi\\), escriba \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "1",
    "hints": [
      "Calcule \\(\\nabla\\times\\vec F\\).",
      "En el plano \\(z=0\\), la normal compatible es \\(\\hat k\\)."
    ],
    "feedbackCorrect": "Se obtiene \\(\\nabla\\times\\vec F=\\langle 1,1,1\\rangle\\). Con normal \\(\\hat k\\), el integrando es \\(1\\). El área del disco unitario es \\(\\pi\\), luego la circulación es \\(\\pi\\) y \\(k=1\\).",
    "feedbackWrong": "Por Stokes, hay que integrar \\((\\nabla\\times\\vec F)\\cdot \\hat k\\) sobre el disco. Como \\(\\nabla\\times\\vec F=\\langle1,1,1\\rangle\\), el componente normal es \\(1\\), y el valor total es \\(\\pi\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s4",
    "topic": "stokes",
    "difficulty": "medio",
    "type": "choice",
    "title": "Orientación en Stokes",
    "statement": "Si se invierte la orientación de la curva frontera en el teorema de Stokes, ¿qué ocurre con el valor de la integral de línea?",
    "options": [
      "Cambia de signo.",
      "No cambia.",
      "Se duplica.",
      "Se hace cero."
    ],
    "answer": 0,
    "hints": [
      "Cambiar la orientación cambia el sentido positivo del borde."
    ],
    "feedbackCorrect": "Al invertir la orientación del borde, la integral de línea cambia de signo. Equivalentemente, habría que invertir la normal para conservar la compatibilidad.",
    "feedbackWrong": "En Stokes, la orientación del borde y la normal están vinculadas. Si se cambia la orientación del borde, el valor de la integral cambia de signo.",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s5",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Círculo en el plano z=1",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle -y,x,0\\rangle\\). Sea \\(C\\) la circunferencia \\(x^2+y^2=9\\) en el plano \\(z=1\\), orientada positivamente vista desde arriba. Si \\(\\oint_C \\vec F\\cdot d\\vec r=k\\pi\\), escriba \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "18",
    "hints": [
      "El rotacional no depende de \\(z\\) en este caso.",
      "Use el disco de radio \\(3\\)."
    ],
    "feedbackCorrect": "Se tiene \\(\\nabla\\times\\vec F=\\langle 0,0,2\\rangle\\). El disco de radio \\(3\\) tiene área \\(9\\pi\\), luego la circulación vale \\(2\\cdot 9\\pi=18\\pi\\).",
    "feedbackWrong": "Por Stokes, basta usar el disco de radio \\(3\\) en el plano \\(z=1\\). Como \\(\\nabla\\times\\vec F=\\langle0,0,2\\rangle\\), el flujo del rotacional es \\(18\\pi\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s6",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Stokes en un cuadrado",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle z,-z,x+y\\rangle\\). Considere \\(C\\) el borde del cuadrado \\(0\\le x\\le1\\), \\(0\\le y\\le1\\), \\(z=0\\), orientado positivamente visto desde arriba. Entonces \\(\\oint_C \\vec F\\cdot d\\vec r\\) vale:",
    "options": [
      "\\(2\\)",
      "\\(1\\)",
      "\\(0\\)",
      "\\(4\\)"
    ],
    "answer": 2,
    "hints": [
      "Calcule el rotacional completo.",
      "Luego tome el componente en la dirección normal \\(\\hat k\\)."
    ],
    "feedbackCorrect": "Para una superficie horizontal con normal \\(\\hat k\\), importa el componente \\(k\\) del rotacional. Aquí ese componente es \\(Q_x-P_y=0-0=0\\), por tanto la circulación es \\(0\\).",
    "feedbackWrong": "Para usar Stokes en una superficie horizontal importa el componente \\(k\\) del rotacional. Aquí \\(Q_x-P_y=0-0=0\\), así que la circulación es \\(0\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s7",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Disco en el plano yz",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle 0,-z,y\\rangle\\). Sea \\(C\\) la circunferencia \\(y^2+z^2=4\\) en el plano \\(x=0\\), orientada de modo compatible con la normal \\(\\hat i\\). Si \\(\\oint_C \\vec F\\cdot d\\vec r=k\\pi\\), escriba \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "8",
    "hints": [
      "Use como superficie el disco en el plano \\(x=0\\).",
      "Calcule el rotacional y tome el componente en dirección \\(x\\)."
    ],
    "feedbackCorrect": "Se obtiene \\(\\nabla\\times\\vec F=\\langle 2,0,0\\rangle\\). Como la normal es \\(\\hat i\\), el integrando es \\(2\\). El área del disco de radio \\(2\\) es \\(4\\pi\\), así que el valor es \\(8\\pi\\).",
    "feedbackWrong": "En el plano \\(x=0\\), la normal compatible es \\(\\hat i\\). Como \\(\\nabla\\times\\vec F=\\langle2,0,0\\rangle\\), el flujo del rotacional sobre el disco vale \\(2\\cdot 4\\pi=8\\pi\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s8",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "statementsVF",
    "title": "Ideas clave de Stokes",
    "statement": "Clasifique cada afirmación sobre el teorema de Stokes. Seleccione Verdadero o Falso en cada fila; la nota es proporcional.",
    "options": [],
    "answer": "por_filas",
    "hints": [
      "La orientación del borde no puede ignorarse.",
      "Stokes depende del borde, no de la superficie particular."
    ],
    "feedbackCorrect": "Correcto: I y IV son verdaderas; II y III son falsas. En Stokes la orientación es esencial, y superficies con la misma frontera y orientación compatible dan la misma circulación.",
    "feedbackWrong": "La clasificación correcta es I: Verdadero, II: Falso, III: Falso, IV: Verdadero. La orientación sí importa y el valor no depende de la superficie particular si se conserva la frontera orientada.",
    "diagram": "stokesDisk3d",
    "statements": [
      {
        "text": "Stokes relaciona \\(\\displaystyle\\oint_C\\vec F\\cdot d\\vec r\\) con el flujo de \\(\\nabla\\times\\vec F\\) sobre una superficie con borde \\(C\\).",
        "correct": true
      },
      {
        "text": "La orientación del borde es irrelevante porque solo importa la superficie.",
        "correct": false
      },
      {
        "text": "Dos superficies con la misma frontera y orientación compatible dan la misma circulación.",
        "correct": true
      },
      {
        "text": "Stokes no se usa para una curva cerrada; solo para superficies cerradas.",
        "correct": false
      }
    ]
  },
  {
    "id": "s9",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Campo gradiente y Stokes",
    "statement": "Si \\(\\vec F=\\nabla \\phi\\) es un gradiente suave en una región del espacio y \\(C\\) es una curva cerrada, entonces \\(\\oint_C \\vec F\\cdot d\\vec r\\) es:",
    "options": [
      "\\(0\\)",
      "Igual al área de la superficie.",
      "Igual al flujo del campo.",
      "Siempre positivo."
    ],
    "answer": 0,
    "hints": [
      "Un gradiente tiene rotacional cero.",
      "También puede pensar en independencia de camino."
    ],
    "feedbackCorrect": "Como \\(\\nabla\\times(\\nabla \\phi)=\\vec 0\\), Stokes da integral nula sobre toda curva cerrada. También puede verse por independencia de camino.",
    "feedbackWrong": "Si \\(\\vec F\\) es gradiente, su rotacional es cero. Entonces, por Stokes, la integral alrededor de cualquier curva cerrada es \\(0\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "s10",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Componente normal del rotacional",
    "statement": "En una superficie horizontal con normal \\(\\hat k\\), el teorema de Stokes calcula la circulación usando principalmente:",
    "options": [
      "El componente \\(k\\) del rotacional.",
      "La divergencia del campo.",
      "La norma del campo.",
      "La componente tangencial del gradiente."
    ],
    "answer": 0,
    "hints": [
      "En \\((\\nabla\\times\\vec F)\\cdot \\hat n\\), sustituya \\(\\hat n=\\hat k\\)."
    ],
    "feedbackCorrect": "Si \\(\\hat n=\\hat k\\), entonces Stokes integra la componente \\(k\\) del rotacional. En el plano \\(z=0\\), eso coincide con \\(Q_x-P_y\\).",
    "feedbackWrong": "La expresión central de Stokes es \\(\\iint_S(\\nabla\\times\\vec F)\\cdot \\hat n\\,dS\\). Para una superficie horizontal, importa la componente del rotacional en dirección \\(\\hat k\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "d1",
    "topic": "divergencia",
    "difficulty": "medio",
    "type": "integer",
    "title": "Flujo sobre una esfera",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle x,y,z\\rangle\\). Para la esfera \\(x^2+y^2+z^2=4\\), orientada hacia afuera, calcule el flujo \\(\\displaystyle \\iint_S \\vec F\\cdot\\hat n\\,dS\\). Si el flujo es \\(k\\pi\\), escriba únicamente \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "32",
    "hints": [
      "Use Gauss.",
      "La divergencia es constante."
    ],
    "feedbackCorrect": "Por Gauss, el flujo es \\(\\iiint_E \\nabla\\cdot\\vec F\\,dV\\). Como \\(\\nabla\\cdot\\vec F=3\\) y el volumen de la esfera de radio \\(2\\) es \\(\\frac{4}{3}\\pi 2^3=\\frac{32}{3}\\pi\\), el flujo vale \\(3\\cdot\\frac{32}{3}\\pi=32\\pi\\).",
    "feedbackWrong": "La divergencia del campo es \\(3\\). Aplicando Gauss sobre la esfera de radio \\(2\\), el flujo resulta \\(3\\cdot\\frac{32}{3}\\pi=32\\pi\\).",
    "diagram": "sphere3d"
  },
  {
    "id": "d2",
    "topic": "divergencia",
    "difficulty": "medio",
    "type": "choice",
    "title": "Gauss en un cubo",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle x,y,z\\rangle\\) y \\(S\\) la frontera del cubo \\(0\\le x,y,z\\le 1\\), orientada hacia afuera. El flujo total es:",
    "options": [
      "\\(3\\)",
      "\\(1\\)",
      "\\(6\\)",
      "\\(0\\)"
    ],
    "answer": 0,
    "hints": [
      "El volumen del cubo es \\(1\\).",
      "La divergencia es \\(3\\)."
    ],
    "feedbackCorrect": "Por Gauss, el flujo es \\(\\iiint_E 3\\,dV=3\\cdot 1=3\\).",
    "feedbackWrong": "Basta usar el teorema de la divergencia: \\(\\nabla\\cdot\\vec F=3\\), el volumen del cubo es \\(1\\), y por tanto el flujo total es \\(3\\).",
    "diagram": "box3d"
  },
  {
    "id": "d3",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Divergencia no constante en un cubo",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle x^2,y^2,z^2\\rangle\\) y \\(S\\) la frontera del cubo unitario. El flujo saliente total vale:",
    "options": [
      "\\(3\\)",
      "\\(1\\)",
      "\\(6\\)",
      "\\(\\tfrac{3}{2}\\)"
    ],
    "answer": 0,
    "hints": [
      "Calcule \\(\\nabla\\cdot\\vec F\\).",
      "Integre sobre \\(0\\le x,y,z\\le1\\)."
    ],
    "feedbackCorrect": "La divergencia es \\(2x+2y+2z\\). Integrando en el cubo unitario: \\(\\iiint (2x+2y+2z)\\,dV = 1+1+1 = 3\\).",
    "feedbackWrong": "Por Gauss, el flujo se reduce a \\(\\iiint_E (2x+2y+2z)\\,dV\\). Cada término aporta \\(1\\), de modo que el flujo total es \\(3\\).",
    "diagram": "box3d"
  },
  {
    "id": "d4",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Flujo sobre un cilindro cerrado",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle x,y,z\\rangle\\). Sea \\(S\\) la superficie cerrada del cilindro \\(x^2+y^2\\le 4\\), \\(0\\le z\\le 3\\), orientada hacia afuera. Si el flujo es \\(k\\pi\\), escriba \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "36",
    "hints": [
      "El volumen del cilindro es \\(\\pi r^2 h\\).",
      "La divergencia es \\(3\\)."
    ],
    "feedbackCorrect": "El volumen del cilindro es \\(\\pi(2^2)(3)=12\\pi\\). Como \\(\\nabla\\cdot\\vec F=3\\), el flujo total es \\(3\\cdot 12\\pi=36\\pi\\).",
    "feedbackWrong": "Usando Gauss: \\(\\nabla\\cdot\\vec F=3\\) y \\(\\text{Vol}(E)=12\\pi\\). Por tanto, el flujo es \\(36\\pi\\), así que \\(k=36\\).",
    "diagram": "cylinder3d"
  },
  {
    "id": "d5",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Campo simple en un cilindro",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle 0,0,z\\rangle\\). Sea \\(S\\) la superficie cerrada del cilindro \\(x^2+y^2\\le 1\\), \\(0\\le z\\le 2\\). Si el flujo total es \\(k\\pi\\), escriba \\(k\\).",
    "options": [],
    "answer": 0,
    "answerValue": "2",
    "hints": [
      "La divergencia es \\(1\\).",
      "El volumen del cilindro es \\(2\\pi\\)."
    ],
    "feedbackCorrect": "Aquí \\(\\nabla\\cdot\\vec F=1\\). El volumen del cilindro es \\(\\pi(1)^2(2)=2\\pi\\). Luego, por Gauss, el flujo total es \\(2\\pi\\).",
    "feedbackWrong": "No hace falta separar tapa, base y superficie lateral. Por Gauss, \\(\\nabla\\cdot\\vec F=1\\), el volumen es \\(2\\pi\\) y el flujo total es \\(2\\pi\\).",
    "diagram": "cylinder3d"
  },
  {
    "id": "d6",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "statementsVF",
    "title": "Ideas clave de Gauss",
    "statement": "Clasifique cada afirmación sobre el teorema de la divergencia de Gauss. Seleccione Verdadero o Falso en cada fila; la nota es proporcional.",
    "options": [],
    "answer": "por_filas",
    "hints": [
      "Gauss usa una integral triple en el volumen.",
      "La divergencia debe considerarse en todo el sólido."
    ],
    "feedbackCorrect": "Correcto: II y IV son verdaderas; I y III son falsas. Gauss usa una integral triple sobre el volumen, y la divergencia debe considerarse en el sólido, no solo en un punto.",
    "feedbackWrong": "La clasificación correcta es I: Falso, II: Verdadero, III: Falso, IV: Verdadero. La integral interior en Gauss es triple y la superficie debe ser cerrada.",
    "diagram": "box3d",
    "statements": [
      {
        "text": "Gauss transforma el flujo por una superficie cerrada en una integral triple de la divergencia sobre el volumen.",
        "correct": true
      },
      {
        "text": "La orientación natural de la superficie cerrada es hacia afuera.",
        "correct": true
      },
      {
        "text": "Si \\(\\nabla\\cdot\\vec F=0\\) en un solo punto del sólido, entonces el flujo total es cero.",
        "correct": false
      },
      {
        "text": "Gauss se puede aplicar directamente a una superficie abierta sin completar una frontera cerrada.",
        "correct": false
      }
    ]
  },
  {
    "id": "d7",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Caja rectangular",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle x,2y,3z\\rangle\\) y sea \\(S\\) la frontera de la caja \\(0\\le x\\le1\\), \\(0\\le y\\le2\\), \\(0\\le z\\le1\\). El flujo total es:",
    "options": [
      "\\(12\\)",
      "\\(6\\)",
      "\\(8\\)",
      "\\(24\\)"
    ],
    "answer": 0,
    "hints": [
      "La divergencia es constante.",
      "El volumen de la caja es \\(2\\)."
    ],
    "feedbackCorrect": "La divergencia es \\(1+2+3=6\\). El volumen de la caja es \\(1\\cdot 2\\cdot 1=2\\). Por Gauss, el flujo total es \\(6\\cdot 2=12\\).",
    "feedbackWrong": "Se usa \\(\\nabla\\cdot\\vec F=6\\) y el volumen \\(2\\). Por el teorema de Gauss, el flujo saliente total es \\(12\\).",
    "diagram": "box3d"
  },
  {
    "id": "d8",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "integer",
    "title": "Divergencia dependiente de z",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle xz,yz,z^2\\rangle\\) y sea \\(S\\) la frontera del cubo unitario \\(0\\le x,y,z\\le1\\). Escriba el flujo total como un número real.",
    "options": [],
    "answer": 0,
    "answerValue": "2",
    "hints": [
      "Calcule \\(\\nabla\\cdot\\vec F\\).",
      "Integre primero respecto de \\(x\\) y \\(y\\) si lo desea."
    ],
    "feedbackCorrect": "La divergencia es \\(z+z+2z=4z\\). Entonces \\(\\iiint_E 4z\\,dV=4\\int_0^1 z\\,dz = 2\\).",
    "feedbackWrong": "Por Gauss, el flujo es \\(\\iiint_E \\nabla\\cdot\\vec F\\,dV\\). Aquí \\(\\nabla\\cdot\\vec F=4z\\), y en el cubo unitario eso integra \\(2\\).",
    "diagram": "box3d"
  },
  {
    "id": "d9",
    "topic": "divergencia",
    "difficulty": "medio",
    "type": "choice",
    "title": "Divergencia nula",
    "statement": "Si \\(\\nabla\\cdot\\vec F=0\\) en un sólido regular \\(E\\) y \\(S=\\partial E\\) está orientada hacia afuera, entonces el flujo total \\(\\iint_S \\vec F\\cdot \\hat n\\,dS\\) es:",
    "options": [
      "\\(0\\)",
      "Siempre positivo",
      "Igual al volumen de \\(E\\)",
      "No puede determinarse"
    ],
    "answer": 0,
    "hints": [
      "Aplique directamente Gauss."
    ],
    "feedbackCorrect": "Por el teorema de la divergencia, \\(\\iint_S \\vec F\\cdot \\hat n\\,dS=\\iiint_E \\nabla\\cdot\\vec F\\,dV=0\\).",
    "feedbackWrong": "Gauss dice que el flujo total es la integral triple de la divergencia. Si esta es cero en todo el sólido, el flujo total también es cero.",
    "diagram": "sphere3d"
  },
  {
    "id": "d10",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Interpretación de Gauss",
    "statement": "En términos físicos, una divergencia positiva en gran parte del sólido suele indicar que el campo:",
    "options": [
      "Tiene fuente neta y flujo saliente positivo.",
      "Tiene circulación constante alrededor del borde.",
      "Es necesariamente conservativo.",
      "Tiene flujo total nulo."
    ],
    "answer": 0,
    "hints": [
      "La divergencia mide densidad de fuente o sumidero."
    ],
    "feedbackCorrect": "Una divergencia positiva indica generación neta o comportamiento de fuente, lo que se traduce en flujo saliente positivo a través de la frontera cerrada.",
    "feedbackWrong": "La interpretación de la divergencia es local: valores positivos corresponden a fuentes netas. Integrando sobre el volumen, esto suele producir flujo saliente positivo.",
    "diagram": "sphere3d"
  },
  {
    "id": "g7_vf_mixed",
    "topic": "green",
    "difficulty": "avanzado",
    "type": "statementsVF",
    "title": "Green: condiciones y signos",
    "statement": "Clasifique cada afirmación. Debe decidir cada fila, no elegir una secuencia fija.",
    "options": [],
    "answer": "por_filas",
    "diagram": "disk2d",
    "hints": [
      "Revise orientación, región encerrada y signo de \\(Q_x-P_y\\)."
    ],
    "feedbackCorrect": "Buena clasificación. La orientación y el signo de \\(Q_x-P_y\\) son esenciales en Green.",
    "feedbackWrong": "Revise que invertir la orientación sí cambia el signo, y que el integrando correcto de Green es \\(Q_x-P_y\\).",
    "statements": [
      {
        "text": "Si se invierte la orientación de \\(C\\), la integral de línea conserva exactamente el mismo valor.",
        "correct": false
      },
      {
        "text": "En Green, el integrando correcto para circulación es \\(Q_x-P_y\\).",
        "correct": true
      },
      {
        "text": "Si \\(Q_x-P_y\\) es constante, la integral se reduce a esa constante multiplicada por el área de \\(D\\).",
        "correct": true
      },
      {
        "text": "El teorema no requiere que \\(C\\) sea cerrada.",
        "correct": false
      }
    ]
  },
  {
    "id": "s11_vf_mixed",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "statementsVF",
    "title": "Stokes: orientación y superficie",
    "statement": "Clasifique cada afirmación. Cada fila se califica por separado.",
    "options": [],
    "answer": "por_filas",
    "diagram": "stokesDisk3d",
    "hints": [
      "Piense en el borde \\(\\partial S\\), no solo en la superficie."
    ],
    "feedbackCorrect": "Correcto. Stokes exige compatibilidad entre orientación del borde y normal de la superficie.",
    "feedbackWrong": "En Stokes, la frontera orientada es central. La superficie puede cambiar si el borde y la orientación compatible se conservan.",
    "statements": [
      {
        "text": "Stokes usa el rotacional \\(\\nabla\\times\\vec F\\).",
        "correct": true
      },
      {
        "text": "La superficie debe ser cerrada para aplicar Stokes.",
        "correct": false
      },
      {
        "text": "Cambiar la orientación del borde no cambia el signo de la integral.",
        "correct": false
      },
      {
        "text": "La orientación del borde y la normal deben ser compatibles.",
        "correct": true
      }
    ]
  },
  {
    "id": "d11_vf_mixed",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "statementsVF",
    "title": "Gauss: flujo y volumen",
    "statement": "Clasifique cada afirmación sobre el flujo por superficies cerradas.",
    "options": [],
    "answer": "por_filas",
    "diagram": "sphere3d",
    "hints": [
      "Gauss usa divergencia y volumen."
    ],
    "feedbackCorrect": "Correcto. El teorema de Gauss convierte flujo total en integral de divergencia sobre el volumen.",
    "feedbackWrong": "Recuerde: en Gauss se integra \\(\\nabla\\cdot\\vec F\\) en el volumen; la superficie debe ser cerrada y la orientación afecta el signo.",
    "statements": [
      {
        "text": "La orientación hacia adentro da el mismo flujo que la orientación hacia afuera.",
        "correct": false
      },
      {
        "text": "Gauss usa la divergencia del campo para calcular flujo cerrado.",
        "correct": true
      },
      {
        "text": "Si la divergencia es constante \\(c\\), el flujo saliente es \\(c\\operatorname{Vol}(E)\\).",
        "correct": true
      },
      {
        "text": "Una superficie abierta siempre encierra por sí sola un volumen.",
        "correct": false
      }
    ]
  },
  {
    "id": "g8_context",
    "topic": "green",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Green con región triangular",
    "statement": "Sea \\(\\vec F(x,y)=\\langle -y,x+2y\\rangle\\). Sea \\(C\\) el borde del triángulo de vértices \\((0,0),(2,0),(0,3)\\), orientado positivamente. Calcule \\(\\displaystyle\\oint_C\\vec F\\cdot d\\vec r\\) usando Green.",
    "options": [
      "\\(12\\)",
      "\\(6\\)",
      "\\(9\\)",
      "\\(3\\)"
    ],
    "answer": 1,
    "hints": [
      "Calcule \\(Q_x-P_y\\).",
      "El área del triángulo es \\(3\\)."
    ],
    "feedbackCorrect": "Aquí \\(P=-y\\), \\(Q=x+2y\\). Entonces \\(Q_x-P_y=1-(-1)=2\\). El área del triángulo es \\(3\\), por tanto la circulación es \\(2\\cdot3=6\\).",
    "feedbackWrong": "Use Green: \\(Q_x-P_y=1-(-1)=2\\). La región triangular tiene área \\(3\\). Entonces \\(\\oint_C\\vec F\\cdot d\\vec r=6\\).",
    "diagram": "tri2d"
  },
  {
    "id": "s12_context",
    "topic": "stokes",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Stokes con elección de superficie",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle -y,x,z^2\\rangle\\). Sea \\(C\\) la circunferencia \\(x^2+y^2=1\\), \\(z=4\\), orientada antihorariamente vista desde arriba. Calcule \\(\\displaystyle\\oint_C\\vec F\\cdot d\\vec r\\).",
    "options": [
      "\\(2\\pi\\)",
      "\\(\\pi\\)",
      "\\(0\\)",
      "\\(8\\pi\\)"
    ],
    "answer": 0,
    "hints": [
      "Use el disco horizontal en \\(z=4\\).",
      "El componente normal del rotacional es \\(2\\)."
    ],
    "feedbackCorrect": "Como \\(\\nabla\\times\\vec F=\\langle0,0,2\\rangle\\), y el disco tiene radio \\(1\\), la integral es \\(2\\cdot\\pi=2\\pi\\).",
    "feedbackWrong": "Por Stokes, basta integrar el componente \\(k\\) del rotacional sobre el disco. Aquí ese componente es \\(2\\) y el área es \\(\\pi\\), por tanto el valor es \\(2\\pi\\).",
    "diagram": "stokesDisk3d"
  },
  {
    "id": "d12_context",
    "topic": "divergencia",
    "difficulty": "avanzado",
    "type": "choice",
    "title": "Gauss con divergencia lineal",
    "statement": "Sea \\(\\vec F(x,y,z)=\\langle x^2,y,z\\rangle\\) y sea \\(S\\) la frontera de la caja \\(0\\le x\\le2\\), \\(0\\le y\\le1\\), \\(0\\le z\\le1\\), orientada hacia afuera. Calcule el flujo total \\(\\displaystyle\\iint_S\\vec F\\cdot\\hat n\\,dS\\).",
    "options": [
      "\\(6\\)",
      "\\(4\\)",
      "\\(8\\)",
      "\\(2\\)"
    ],
    "answer": 2,
    "hints": [
      "La divergencia es \\(2x+1+1=2x+2\\).",
      "Integre \\(2x+2\\) en la caja."
    ],
    "feedbackCorrect": "Por Gauss, el flujo es \\(\\int_0^2\\int_0^1\\int_0^1(2x+2)\\,dz\\,dy\\,dx=\\int_0^2(2x+2)\\,dx=8\\).",
    "feedbackWrong": "La divergencia es \\(2x+2\\). Integrando en la caja: \\(\\int_0^2(2x+2)dx=8\\).",
    "diagram": "box3d"
  }
];
})();
