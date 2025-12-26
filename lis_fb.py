import time

# Tipo: Recursividad Pura (Top-Down sin memoria)
# Complejidad: O(2^n) - Exponencial
# Explicación: Explora el árbol completo de decisiones cada vez.
def lisEndingAtIdx_Recursive(arr, idx):
    if idx == 0:
        return 1

    mx = 1
    # Explora todos los anteriores sin guardar el resultado
    for prev in range(idx):
        if arr[prev] < arr[idx]:
            
            res_prev = lisEndingAtIdx_Recursive(arr, prev)
            mx = max(mx, res_prev + 1)
    return mx

def lis_brute_force(arr):
    n = len(arr)
    if n == 0: return 0
    res = 1
    for idx in range(n):
        res = max(res, lisEndingAtIdx_Recursive(arr, idx))
    return res


def lis_dynamic_programming(arr):
    n = len(arr)
    if n == 0: return 0
    # dp[i] guardará la LIS que TERMINA obligatoriamente en index i
    dp = [1] * n

    #Iteración
    for i in range(1, n):
        for j in range(i):
            
            if arr[i] > arr[j]:
                # "¿Es eso mejor que lo que ya tengo guardado en dp[i]?"
                dp[i] = max(dp[i], dp[j] + 1)
    #valor más alto encontrado en toda la tabla.
    return max(dp)

# ==========================================
# EJECUCIÓN Y PRUEBAS
# ==========================================
arr = [6, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, -12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]

if __name__ == "__main__":
    print(f"Longitud de la lista: {len(arr)}")
    print(f"Lista: {arr}")
    print("-" * 50)

    # 1. Ejecutar PD primero (para que veas la velocidad)
    print("Ejecutando Programación Dinámica...")
    start = time.time()
    res_dp = lis_dynamic_programming(arr)
    end = time.time()
    print(f"Resultado PD: {res_dp}")
    print(f"Tiempo PD: {end - start:.6f} segundos")

    print("-" * 50)

    # 2. Ejecutar Fuerza Bruta
    print("Ejecutando Fuerza Bruta")
    start = time.time()
    res_bf = lis_brute_force(arr)
    end = time.time()
    print(f"Resultado Fuerza Bruta: {res_bf}")
    print(f"Tiempo Fuerza Bruta: {end - start:.4f} segundos")
    
    print("-" * 50)
    print(f"Diferencia: PD fue {int((end-start) / 0.0001)} veces más rápido (aprox).")
